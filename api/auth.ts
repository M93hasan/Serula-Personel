import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import type { DatabaseSync } from 'node:sqlite'
import { check, Problem } from './rules.ts'
import { handler } from './service.ts'

const token=()=>randomBytes(32).toString('hex')
const digest=(s:string)=>createHash('sha256').update(s).digest('hex')
function derive(password:string,salt:string) {
  return new Promise<Buffer>((resolve,reject)=>scrypt(password,salt,64,
    {N:131072,r:8,p:1,maxmem:160*1024*1024},(err,key)=>err?reject(err):resolve(key)))
}
async function encode(password:string) {
  check(typeof password==='string' && password.length>=12 && password.length<=256,'PASSWORD_LENGTH')
  const salt=token()
  return salt+'.'+(await derive(password,salt)).toString('hex')
}
async function matches(password:string,stored?:string) {
  check(typeof password==='string' && password.length<=256,'INVALID_LOGIN')
  const [salt,key]=stored?.split('.')??[token(),'00'.repeat(64)]
  return timingSafeEqual(await derive(password,salt),Buffer.from(key,'hex')) && !!stored
}
// Offline provisioning only. Deliver this single-use value via a trusted channel.
export function issueTicket(db:DatabaseSync,company:string,person:string,email:string,now=Date.now()) {
  check(typeof email==='string' && /^[^@\s]+@[^@\s]+$/.test(email) && email.length<=254,'EMAIL')
  email=email.toLowerCase()
  const secret=token()
  db.prepare('INSERT INTO accounts(company,person,email) VALUES(?,?,?) ON CONFLICT(company,person) DO NOTHING').run(company,person,email)
  check(db.prepare('SELECT 1 FROM accounts WHERE company=? AND person=? AND email=?').get(company,person,email),'EMAIL')
  db.prepare('INSERT OR REPLACE INTO tickets VALUES(?,?,?,?)').run(digest(secret),company,person,now+1800000)
  return secret
}
export function gateway(db:DatabaseSync,clock=Date.now) {
  const serve=handler(db,clock)
  const get=(sql:string,...args:(string|number)[])=>db.prepare(sql).get(...args)
  const run=(sql:string,...args:(string|number)[])=>db.prepare(sql).run(...args)
  const reply=(v:unknown,status=200)=>Response.json(v,{status,headers:{'Cache-Control':'no-store'}})
  const ok=()=>reply({ok:true})
  return async (req:Request)=>{
    const {pathname:path,origin}=new URL(req.url)
    try {
      check(!req.headers.has('Origin')||req.headers.get('Origin')===origin,'FORBIDDEN')
      const write=req.method==='POST'
      let b
      if(write) {
        check(req.headers.get('Content-Type')?.split(';')[0]==='application/json','JSON_REQUIRED')
        const reader=req.body?.getReader()
        const decoder=new TextDecoder()
        let size=0, data=''
        while(reader) {
          const {done,value}=await reader.read()
          if(done) break
          size+=value.length
          check(size<=65536,'TOO_LARGE')
          data+=decoder.decode(value,{stream:true})
        }
        try { b=JSON.parse(data+decoder.decode()) } catch { throw new Problem('INVALID_BODY') }
        check(b && typeof b==='object' && !Array.isArray(b),'INVALID_BODY')
        req=new Request(req.url,{method:'POST',headers:req.headers,body:data})
      }
      if(write && path==='/auth/login') {
        check(typeof b.company==='string' && typeof b.email==='string','INVALID_LOGIN')
        const email=b.email.toLowerCase()
        const sql='SELECT a.* FROM accounts a JOIN people p ON p.company=a.company AND p.id=a.person WHERE a.company=? AND a.email=? AND p.active=1'
        const a=get(sql,b.company,email)
        check(!a || Number(a.blocked)<=clock(),'RATE_LIMIT')
        if(!await matches(b.password,a?.password as string)) {
          run('UPDATE accounts SET failures=(failures+1)%5,blocked=CASE WHEN failures=4 THEN ? ELSE blocked END WHERE company=? AND email=? AND blocked<=?',clock()+900000,b.company,email,clock())
          throw new Problem('INVALID_LOGIN')
        }
        const now=clock(), access=token(), expires=now+43200000
        db.exec('BEGIN IMMEDIATE')
        const live=get(sql,b.company,email)
        check(a && live && live.password===a.password && Number(live.blocked)<=now,'INVALID_LOGIN')
        run('UPDATE accounts SET failures=0,blocked=0 WHERE company=? AND email=?',b.company,email)
        run('DELETE FROM sessions WHERE expires<=?',now)
        run('INSERT INTO sessions VALUES(?,?,?,?,?,?)',digest(access),b.company,String(a.person),now,expires,String(b.device??'').slice(0,80))
        db.exec('COMMIT')
        return reply({token:access,expires})
      }
      if(write && path==='/auth/redeem') {
        check(typeof b.ticket==='string','INVALID_LOGIN')
        const hash=digest(b.ticket)
        check(get('SELECT 1 FROM tickets WHERE digest=? AND expires>?',hash,clock()),'INVALID_LOGIN')
        const password=await encode(b.password)
        db.exec('BEGIN IMMEDIATE')
        const a=get('DELETE FROM tickets WHERE digest=? AND expires>? RETURNING *',hash,clock())
        check(a,'INVALID_LOGIN')
        run('UPDATE accounts SET password=?,failures=0,blocked=0 WHERE company=? AND person=?',password,String(a.company),String(a.person))
        run('DELETE FROM sessions WHERE company=? AND person=?',String(a.company),String(a.person))
        db.exec('COMMIT')
        return ok()
      }
      const auth=req.headers.get('Authorization')
      check(auth && /^Bearer [a-f0-9]{64}$/.test(auth),'UNAUTHENTICATED')
      const hash=digest(auth.slice(7))
      const lookup=()=>get('SELECT s.* FROM sessions s JOIN people p ON p.company=s.company AND p.id=s.person WHERE digest=? AND expires>? AND p.active=1',hash,clock())
      const s=lookup()
      check(s,'UNAUTHENTICATED')
      const company=String(s.company),id=String(s.person)
      if(req.method==='GET' && path==='/auth/sessions')
        return reply(db.prepare('SELECT created,expires,device,digest=? AS current FROM sessions WHERE company=? AND person=? AND expires>?').all(hash,company,id,clock()))
      if(write && path==='/auth/logout') {
        run('DELETE FROM sessions WHERE digest=?',hash)
        return ok()
      }
      if(write && (path==='/auth/logout-all'||path==='/auth/password')) {
        if(path==='/auth/password') {
          const a=get('SELECT password FROM accounts WHERE company=? AND person=?',company,id)
          check(await matches(b.current,a?.password as string),'INVALID_LOGIN')
          const password=await encode(b.password)
          db.exec('BEGIN IMMEDIATE')
          check(lookup(),'UNAUTHENTICATED')
          run('UPDATE accounts SET password=? WHERE company=? AND person=?',password,company,id)
          run('DELETE FROM tickets WHERE company=? AND person=?',company,id)
        }
        run('DELETE FROM sessions WHERE company=? AND person=?',company,id)
        if(db.isTransaction) db.exec('COMMIT')
        return ok()
      }
      return await serve(req,{company,id},()=>!!lookup())
    } catch(e) {
      if(db.isTransaction) db.exec('ROLLBACK')
      const error=e instanceof Problem?e.message:'INTERNAL'
      return reply({error},error==='INTERNAL'?500:error==='RATE_LIMIT'?429:error==='FORBIDDEN'?403:
        ['INVALID_LOGIN','UNAUTHENTICATED'].includes(error)?401:400)
    }
  }
}
