import { createServer,IncomingMessage } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync,readdirSync } from 'node:fs'
import { Readable } from 'node:stream'
import { gateway,issueTicket } from './auth.ts'
import { check } from './rules.ts'

export function migrate(db:DatabaseSync) {
  const root=new URL('../db/migrations/',import.meta.url)
  db.exec('PRAGMA foreign_keys=ON; CREATE TABLE IF NOT EXISTS schema_history(name TEXT PRIMARY KEY) STRICT')
  for(const name of readdirSync(root).filter(n=>/^\d+_\w+\.sql$/.test(n)).sort()) {
    db.exec('BEGIN IMMEDIATE')
    try {
      if(!db.prepare('SELECT 1 FROM schema_history WHERE name=?').get(name)) {
        const columns=db.prepare("SELECT name FROM pragma_table_info('companies')").all()
        if(name.startsWith('0001')&&columns.length) {
          check(columns.length===1 && db.prepare("SELECT 1 FROM sqlite_schema WHERE name='receipts'").get(),'UNKNOWN_SCHEMA')
        } else db.exec(readFileSync(new URL(name,root),'utf8'))
        db.prepare('INSERT INTO schema_history VALUES(?)').run(name)
      }
      db.exec('COMMIT')
    } catch(e) { db.exec('ROLLBACK'); throw e }
  }
}
function request(req:IncomingMessage,origin:string) {
  const headers=new Headers()
  for(const [k,v] of Object.entries(req.headers)) if(v) headers.set(k,String(v))
  const url=new URL(req.url??'/',origin)
  check(url.origin===origin&&req.headers.host===url.host,'HOST')
  return new Request(url,{method:req.method,headers,...(req.method==='POST'?
    {body:Readable.toWeb(req) as ReadableStream,duplex:'half'}:{})})
}
if(import.meta.main) {
  process.umask(0o077)
  const [command,company,person,email]=process.argv.slice(2)
  const db=new DatabaseSync(process.env.PERSONNEL_DB??'personnel.local.sqlite')
  migrate(db)
  if(command==='demo') {
    db.exec(readFileSync(new URL('../db/seeds/dahab.sql',import.meta.url),'utf8'))
    db.exec("INSERT OR IGNORE INTO people(company,id,name,role) VALUES('DAHAB','demo','Test','owner')")
    check(!db.prepare("SELECT 1 FROM accounts WHERE company='DAHAB' AND person='demo'").get(),'ALREADY_CREATED')
    console.log(issueTicket(db,'DAHAB','demo','demo@example.test'))
  } else if(command==='company'||command==='invite') {
    check(company&&person&&email,'ARGS')
    db.exec('BEGIN IMMEDIATE')
    try {
      if(command==='company') {
        db.prepare('INSERT INTO companies(id) VALUES(?)').run(company)
        db.prepare("INSERT INTO people(company,id,name,role) VALUES(?,?,?,'owner')").run(company,person,person)
      }
      const ticket=issueTicket(db,company,person,email)
      db.exec('COMMIT')
      console.log(ticket)
    } catch(e) { db.exec('ROLLBACK'); throw e }
  } else if(command==='serve') {
    const api=gateway(db)
    createServer(async(req,res)=>{
      try {
        const reply=await api(request(req,'http://127.0.0.1:8787'))
        res.writeHead(reply.status,Object.fromEntries(reply.headers))
        res.end(Buffer.from(await reply.arrayBuffer()))
      } catch {res.writeHead(400);res.end()}
    }).listen(8787,'127.0.0.1')
  } else throw new Error('demo | serve | company COMPANY PERSON EMAIL | invite COMPANY PERSON EMAIL')
}
