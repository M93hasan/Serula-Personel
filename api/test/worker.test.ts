import { DatabaseSync } from 'node:sqlite'
import { readFileSync,readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { edge } from '../worker.ts'
import test from 'node:test'
import assert from 'node:assert/strict'

test('SQLite simulation of D1 batch rollback, concurrent receipts and R2 access',async t=>{
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  const migrations=new URL('../../db/migrations/',import.meta.url)
  for(const name of readdirSync(migrations).sort()) db.exec(readFileSync(new URL(name,migrations),'utf8'))
  const token='a'.repeat(64)
  db.exec(`INSERT INTO companies(id) VALUES ('A');
    INSERT INTO people(company,id,name,role) VALUES ('A','e','Example','employee');
    INSERT INTO accounts(company,person,email) VALUES ('A','e','fake@example.test');
    INSERT INTO stores(company,id,name,lat,lon,verified) VALUES ('A','one','One',0,0,1);
    INSERT INTO assignments VALUES('A','e','one',0,3000);`)
  db.prepare("INSERT INTO sessions VALUES(?,'A','e',0,5000,'test')").run(createHash('sha256').update(token).digest('hex'))
  const files=new Map()
  const env={DB:{
    prepare:(sql:string)=>({bind:(...args:any[])=>({
      first:async()=>db.prepare(sql).get(...args),
      all:async()=>({results:db.prepare(sql).all(...args)}),
      execute:()=>({results:db.prepare(sql).all(...args)})
    })}),
    async batch(statements:any[]) {
      db.exec('BEGIN')
      try {
        const results=statements.map(s=>s.execute())
        db.exec('COMMIT')
        return results
      } catch(e) {db.exec('ROLLBACK'); throw e}
    }
  },DOCS:{put:async(k,v)=>files.set(k,v),get:async k=>({body:files.get(k)})}}
  let now=1000
  const call=(path,body?,key='first',type='application/json')=>edge(new Request('https://example.test'+path,{
    headers:{Authorization:'Bearer '+token,'Idempotency-Key':key,'Content-Type':type},method:body?'POST':'GET',body
  }),env,()=>now)
  const body=JSON.stringify({store:'one',action:'start',fix:{lat:0,lon:0,sampled:now,accuracy:1}})
  const responses=await Promise.all([call('/events',body),call('/events',body)])
  for(const r of responses) assert.deepEqual(await r.json(),{seq:1,at:1000})
  now=3000
  assert.equal((await call('/events',JSON.stringify({action:'pause',store:'one'}),'next')).status,409)
  assert.equal(db.prepare('SELECT count(*) n FROM events').get().n,1)
  const pdf=await (await call('/documents','%PDF-test','doc','application/pdf')).json()
  assert.ok(pdf.id)
  assert.equal((await call('/documents?id='+pdf.id+'&person=x')).status,403)
  assert.equal(await (await call('/documents?id='+pdf.id)).text(),'%PDF-test')
  assert.equal((await call('/documents','fake','doc','image/png')).status,422)
})
