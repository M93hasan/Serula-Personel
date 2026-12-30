import { check,day,next,Problem,verify,zone } from './rules.ts'

type Statement={
  bind(...args:unknown[]):Statement
  first():Promise<any>
  all():Promise<{results:any[]}>
}
type Env={
  DB:{prepare(sql:string):Statement,batch(statements:Statement[]):Promise<{results:any[]}[]>}
  DOCS?:{put(key:string,body:ArrayBuffer):Promise<unknown>,get(key:string):Promise<{body:ReadableStream}|null>}
}
async function sha(value:string) {
  const buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))
  return Array.from(new Uint8Array(buf),x=>x.toString(16).padStart(2,'0')).join('')
}
async function limited(req:Request,max:number) {
  const reader=req.body?.getReader()
  check(reader,'BODY')
  const chunks=[]
  let size=0
  for(;;) {
    const {done,value}=await reader.read()
    if(done) break
    size+=value.length
    check(size<=max,'SIZE')
    chunks.push(value)
  }
  return new Blob(chunks).arrayBuffer()
}
export async function edge(req:Request,env:Env,clock=Date.now) {
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  const reply=(x:unknown,status=200)=>Response.json(x,{headers,status})
  const {pathname:path,origin,searchParams}=new URL(req.url)
  const sql=(s:string,...args:unknown[])=>env.DB.prepare(s).bind(...args)
  try {
    const auth=req.headers.get('Authorization')
    check(!req.headers.has('Origin')||req.headers.get('Origin')===origin,'FORBIDDEN')
    check(auth&&/^Bearer [a-f0-9]{64}$/.test(auth),'UNAUTHENTICATED')
    const digest=await sha(auth.slice(7)),now=clock()
    const session=`SELECT p.company,p.id,p.role,p.payroll FROM sessions s JOIN people p
      ON s.company=p.company AND s.person=p.id WHERE digest=? AND expires>? AND p.active=1`
    const a=await sql(session,digest,now).first()
    check(a,'UNAUTHENTICATED')
    const {company:c,id:me}=a
    if(path==='/session'&&req.method==='GET')
      return reply({...a,zone,payroll:a.role==='owner'||(a.role==='manager'&&!!a.payroll)})
    if(path==='/documents'&&env.DOCS) {
      const bucket=env.DOCS
      const person=searchParams.get('person')??me
      check(person===me||a.role==='owner','FORBIDDEN')
      const prefix=encodeURIComponent(c)+'/'
      if(req.method==='GET') {
        const id=searchParams.get('id')
        if(!id) return reply((await sql('SELECT id,mime,bytes,created FROM documents WHERE company=? AND person=? ORDER BY created DESC LIMIT 100',c,person).all()).results)
        const d=await sql('SELECT * FROM documents WHERE company=? AND person=? AND id=?',c,person,id).first()
        check(d,'NOT_FOUND')
        const file=await bucket.get(prefix+d.id)
        check(file,'NOT_FOUND')
        await sql("INSERT INTO audit(company,actor,at,operation,details) VALUES(?,?,?,'document.read',?) RETURNING id",c,me,clock(),JSON.stringify({id})).first()
        return new Response(file.body,{headers:{...headers,'Content-Type':d.mime,'Content-Disposition':'attachment'}})
      }
      if(req.method==='POST') {
        const bytes=await limited(req,5*1024*1024)
        const signature=Array.from(new Uint8Array(bytes).slice(0,8),x=>x.toString(16).padStart(2,'0')).join('')
        const mime=signature.startsWith('255044462d')?'application/pdf':signature==='89504e470d0a1a0a'?'image/png':
          signature.startsWith('ffd8ff')?'image/jpeg':null
        check(mime&&mime===req.headers.get('Content-Type'),'MIME')
        check(await sql('SELECT 1 FROM people WHERE company=? AND id=?',c,person).first(),'FORBIDDEN')
        const id=crypto.randomUUID()
        await bucket.put(prefix+id,bytes)
        await env.DB.batch([
          sql('INSERT INTO documents VALUES(?,?,?,?,?,?,?)',id,c,person,mime,bytes.byteLength,now,me),
          sql("INSERT INTO audit(company,actor,at,operation,details) VALUES(?,?,?,'document.write',?)",c,me,now,JSON.stringify({id}))
        ])
        return reply({id})
      }
    }
    check(path==='/events'&&req.method==='POST','NOT_FOUND')
    const key=req.headers.get('Idempotency-Key')
    check(key&&/^[a-zA-Z0-9_-]{1,100}$/.test(key),'INVALID_KEY')
    let b
    try { b=JSON.parse(new TextDecoder().decode(await limited(req,8192))) }
    catch { throw new Problem('INVALID_BODY') }
    check(b&&typeof b.store==='string'&&typeof b.action==='string','INVALID_BODY')
    const fingerprint=await sha(JSON.stringify([path,b]))
    const replay=async()=>{
      const old=await sql(`SELECT r.fingerprint,e.seq,e.at FROM edge_events r JOIN events e ON r.seq=e.seq
        WHERE r.company=? AND r.actor=? AND r.key=?`,c,me,key).first()
      if(old) {
        check(old.fingerprint===fingerprint,'KEY_REUSED')
        return reply({seq:old.seq,at:old.at})
      }
    }
    const prior=await replay()
    if(prior) return prior
    const last='SELECT seq,action,at,store FROM events WHERE company=? AND person=? ORDER BY at DESC LIMIT 1'
    const site='SELECT * FROM stores WHERE company=? AND id=? AND active=1'
    const [history,shops]=await env.DB.batch([sql(last,c,me),sql(site,c,b.store)])
    const prev=history.results[0],s=shops.results[0]
    check(s,'FORBIDDEN')
    const at=clock()
    if(!next[(prev?.action??'end') as keyof typeof next].includes(b.action)||
      (prev&&(prev.at>=at||(b.action!=='start'&&prev.store!==b.store))))
      return await replay()??reply({error:'BAD_SEQUENCE'},409)
    if(['start','end'].includes(b.action)) verify(s,b.fix,at)
    // Guard the snapshot inside the same batch as the insert. The receipt's
    // NOT NULL constraint aborts the batch when the conditional insert skips.
    const marker=crypto.randomUUID()
    const insert=sql(`INSERT INTO events(company,person,store,action,at,recorded,actor,edge_id)
      SELECT ?,?,?,?,?,?,?,? WHERE EXISTS(SELECT 1 FROM (${session}) WHERE company=? AND id=?)
      AND EXISTS(SELECT 1 FROM assignments WHERE company=? AND person=? AND store=? AND starts<=? AND ends>?)
      AND EXISTS(SELECT 1 FROM stores WHERE company=? AND id=? AND active=1 AND verified=? AND lat IS ?
        AND lon IS ? AND radius=? AND age=? AND accuracy=?)
      AND coalesce((SELECT seq FROM (${last})),0)=?
      AND NOT EXISTS(SELECT 1 FROM locks WHERE company=? AND month BETWEEN ? AND ?)
      RETURNING seq,at`,c,me,b.store,b.action,at,at,me,marker,digest,at,c,me,c,me,b.store,at,at,c,b.store,
      s.verified,s.lat,s.lon,s.radius,s.age,s.accuracy,c,me,prev?.seq??0,c,
      day(b.action==='start'?at:prev.at).slice(0,7),day(at).slice(0,7))
    try {
      const [saved]=await env.DB.batch([insert,
        sql('INSERT INTO edge_events VALUES(?,?,?,?,(SELECT seq FROM events WHERE edge_id=?))',c,me,key,fingerprint,marker),
        sql('UPDATE corrections SET superseded=(SELECT seq FROM edge_events WHERE company=? AND actor=? AND key=?) WHERE company=? AND last_seq=? AND approved_event IS NULL AND rejected IS NULL',c,me,key,c,prev?.seq??0),
        sql("INSERT INTO audit(company,actor,store,at,operation,details) VALUES(?,?,?,?,'/events',?)",c,me,b.store,at,JSON.stringify({action:b.action}))
      ])
      return reply(saved.results[0])
    } catch(e) {
      const retry=await replay()
      if(retry) return retry
      if(String(e).includes('constraint')) return reply({error:'CONFLICT'},409)
      throw e
    }
  } catch(e) {
    const error=e instanceof Problem?e.message:'INTERNAL'
    return reply({error},error==='UNAUTHENTICATED'?401:error==='FORBIDDEN'?403:error==='NOT_FOUND'?404:
      error==='KEY_REUSED'?409:error==='INTERNAL'?500:422)
  }
}
export default {fetch:(req:Request,env:Env)=>edge(req,env)}
