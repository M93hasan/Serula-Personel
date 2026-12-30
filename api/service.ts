import { report,csv } from './reports.ts'
import { operations } from './operations.ts'
import type { DatabaseSync, SQLInputValue } from 'node:sqlite'
import { createHash } from 'node:crypto'
import { check, day, next, Problem, split, sunday, verify, zone } from './rules.ts'
import type { Fix, Site } from './rules.ts'

type Principal = {company:string, id:string}
type Command = {store:string, action:string, fix:Fix, proposed:number, reason:string, id:number, revision?:boolean}
type Event = {seq:number, store:string, action:keyof typeof next, at:number}
type Actor = {role:string, payroll:number}
type Correction = {person:string, store:string, proposed:number, last_seq:number,rejected:string|null, approved_event:number|null}

// The host supplies a verified principal. Never derive this argument from request JSON.
export function handler(db:DatabaseSync, clock=Date.now) {
  db.exec('PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000')
  const one = <T>(sql:string,...args:SQLInputValue[]) =>
    db.prepare(sql).get(...args) as T|undefined
  const all = (sql:string,...args:SQLInputValue[]) => db.prepare(sql).all(...args)
  const run = (sql:string,...args:SQLInputValue[]) => db.prepare(sql).run(...args)

  function execute(p:Principal, url:URL, body:Command|null, key:string|null) {
    const {company:c,id:me}=p
    const now=clock()
    const actor=one<Actor>('SELECT role,payroll FROM people WHERE company=? AND id=? AND active=1',c,me)
    check(actor,'FORBIDDEN')
    const owner=actor.role==='owner'
    const assigned=(id:string,store:string,t:number)=>one(
      'SELECT 1 FROM assignments WHERE company=? AND person=? AND store=? AND starts<=? AND ends>?',c,id,store,t,t)
    const manages=(store:string)=>owner || (actor.role==='manager' && !!assigned(me,store,now))
    const last=(id:string)=>one<Event>(
      'SELECT seq,store,action,at FROM events WHERE company=? AND person=? ORDER BY at DESC LIMIT 1',c,id)
    const current=last(me)
    const allowed=next[current?.action??'end']
    const path=url.pathname
    if(!body) {
      if(path==='/session') return {company:c,id:me,role:actor.role,zone,
        ...one('SELECT p.name,c.name AS companyName,c.currency FROM people p JOIN companies c ON c.id=p.company WHERE p.company=? AND p.id=?',c,me),
        payroll:owner || (actor.role==='manager' && actor.payroll===1)}
      if(path==='/stores') return all('SELECT id,name,verified,active,address,map,hours,minimum,radius,age,accuracy FROM stores WHERE company=?',c)
        .filter(s=>owner || (s.active && assigned(me,String(s.id),now)))
      if(path==='/today') {
        const shifts=all('SELECT store,starts,ends FROM shifts WHERE company=? AND person=? AND state=\'published\'',c,me)
          .filter(s=>day(Number(s.starts))<=day(now) && day(Number(s.ends)-1)>=day(now))
        const open=!!current&&current.action!=='end'
        const first=open?one<{at:number}>("SELECT at FROM events WHERE company=? AND person=? AND action='start' ORDER BY at DESC LIMIT 1",c,me):null
        const visits=first?all('SELECT action,at FROM events WHERE company=? AND person=? AND at>=? ORDER BY at',c,me,first.at):[]
        const totalBreakMs=visits.reduce((total,v,i)=>total+(v.action==='pause'?Number(visits[i+1]?.at??now)-Number(v.at):0),0)
        const currentState=open?(current?.action==='pause'?'on_break':'working'):
          current&&day(current.at)===day(now)?'clocked_out':'not_started'
        return {date:day(now),week:sunday(now),shifts,allowed,activeStore:open?current?.store:null,
          serverTimeMs:now,actualStartMs:first?.at??null,currentState,totalBreakMs}
      }
      if(!['/people','/corrections','/timesheet','/reports'].includes(path))
        return operations(db,c,me,actor.role,now,url,null,manages)
      const store=url.searchParams.get('store')
      if(path==='/people' && (store||owner) && (owner||manages(store!))) {
        const records=all(`SELECT p.id,p.name,p.role,p.active,
          (SELECT a.store FROM assignments a WHERE a.company=p.company AND a.person=p.id AND a.starts<=? AND a.ends>?
            AND (?='' OR a.store=?) ORDER BY a.starts DESC,a.store LIMIT 1) AS storeId
          FROM people p WHERE p.company=? AND p.active=1`,now,now,store||'',store||'',c)
        return records.filter(p=>!store||p.storeId).map(p=>{
          const id=String(p.id),event=last(id)
          const onDuty=event && (!store||event.store===store) && event.action!=='end'
          const off=one("SELECT 1 FROM requests WHERE company=? AND person=? AND (?='' OR store=?) AND status='approved' AND starts<=? AND ends>?",c,id,store||'',store||'',now,now)
          const missed=one("SELECT 1 FROM shifts s WHERE company=? AND person=? AND (?='' OR store=?) AND state='published' AND starts<? AND ends>? AND NOT EXISTS (SELECT 1 FROM events e WHERE e.company=s.company AND e.person=s.person AND e.store=s.store AND action='start' AND at>=s.starts AND at<s.ends)",c,id,store||'',store||'',now,now)
          return {...p,active:true,storeId:onDuty?event.store:p.storeId,
            liveStatus:onDuty?(event.action==='pause'?'on_break':'working'):off?'on_leave':missed?'late':'expected'}
        })
      }
      check(store && (manages(store)||assigned(me,store,now)),'FORBIDDEN')
      if(path==='/people') return all(
        'SELECT id,name FROM people WHERE company=? AND active=1',c)
        .filter(r=>(manages(store)||r.id===me) && assigned(String(r.id),store,now))
      if(path==='/corrections') return all(
        'SELECT id,person,proposed,reason,requested,approved_event,superseded,rejected FROM corrections WHERE company=? AND store=? AND (? OR person=?)',
        c,store,Number(manages(store)),me)
      const range={starts:Number(url.searchParams.get('starts')??0),ends:Number(url.searchParams.get('ends')??4102444800000)}
      if(path==='/reports') {
        const ids=manages(store)?all('SELECT DISTINCT person FROM assignments WHERE company=? AND store=? AND starts<? AND ends>? ORDER BY person',c,store,range.ends,range.starts):[{person:me}]
        const rows=ids.map(r=>({person:r.person,...report(db,c,String(r.person),store,range,now)}))
        return url.searchParams.get('format')==='csv'?csv(rows):rows
      }
      if(path==='/timesheet') {
        const id=url.searchParams.get('person')??me
        check(id===me || manages(store),'FORBIDDEN')
        const events=all('SELECT seq,action,at,recorded,actor,revision FROM events WHERE company=? AND person=? AND store=? ORDER BY at',c,id,store)
        const work:Record<string,number>={}, breaks:Record<string,number>={}
        for(let i=1;i<events.length;i++) {
          const prev=events[i-1]
          if(prev.action==='end') continue
          const target=prev.action==='pause'?breaks:work
          for(const [date,ms] of Object.entries(split({starts:Number(prev.at),ends:Number(events[i].at)})))
            target[date]=(target[date]??0)+ms
        }
        const planned=all('SELECT starts,ends FROM shifts WHERE company=? AND person=? AND store=? AND state=\'published\'',c,id,store)
        return {events,planned,work,breaks,summary:report(db,c,id,store,range,now),incomplete:!!events.length && events.at(-1)?.action!=='end'}
      }
      throw new Problem('NOT_FOUND')
    }

    check(key && /^[a-zA-Z0-9_-]{1,100}$/.test(key),'INVALID_KEY')
    const hash=createHash('sha256').update(JSON.stringify([path,body])).digest('hex')
    const old=one<{fingerprint:string,result:string}>(
      'SELECT fingerprint,result FROM receipts WHERE company=? AND actor=? AND key=?',c,me,key)
    if(old) {
      check(old.fingerprint===hash,'KEY_REUSED')
      return JSON.parse(old.result)
    }
    function append(id:string,store:string,action:string,at:number,revision=0) {
      return run('INSERT INTO events(company,person,store,action,at,recorded,actor,revision) VALUES(?,?,?,?,?,?,?,?)',
        c,id,store,action,at,now,me,revision).lastInsertRowid
    }
    function locked(start:number,end:number) {
      return all('SELECT month FROM locks WHERE company=? AND month BETWEEN ? AND ?',
        c,day(start).slice(0,7),day(end).slice(0,7))
    }
    let result
    if(path==='/events') {
      const {store,action,fix}=body
      check(typeof store==='string' && assigned(me,store,now),'FORBIDDEN')
      check(allowed.includes(action) && (!current || (now>current.at &&
        (action==='start'||current.store===store))),'BAD_SEQUENCE')
      check(!locked(action==='start'?now:current!.at,now).length,'LOCKED')
      if(action==='start'||action==='end') {
        const site=one<Site>('SELECT * FROM stores WHERE company=? AND id=? AND active=1',c,store)
        check(site,'FORBIDDEN')
        verify(site,fix,now)
      }
      result={seq:append(me,store,action,now),at:now}
      if(current) run('UPDATE corrections SET superseded=? WHERE last_seq=? AND approved_event IS NULL AND rejected IS NULL',result.seq,current.seq)
    } else if(path==='/corrections') {
      const {proposed,reason}=body
      check(current && allowed.includes('end') && Number.isSafeInteger(proposed) &&
        proposed>current.at && proposed<=now && typeof reason==='string' &&
        reason.trim().length>0 && reason.length<=500,'INVALID_CORRECTION')
      check(assigned(me,current.store,proposed),'FORBIDDEN')
      check(!one('SELECT 1 FROM corrections WHERE last_seq=? AND approved_event IS NULL AND rejected IS NULL',current.seq),'PENDING')
      result={id:run('INSERT INTO corrections(company,person,store,last_seq,proposed,reason,requested) VALUES(?,?,?,?,?,?,?)',
        c,me,current.store,current.seq,proposed,reason.trim(),now).lastInsertRowid}
    } else if(path==='/approve') {
      check(Number.isSafeInteger(body.id),'INVALID_ID')
      const q=one<Correction>('SELECT * FROM corrections WHERE company=? AND id=?',c,body.id)
      check(q && manages(q.store) && q.person!==me,'FORBIDDEN')
      const event=last(q.person)
      check(!q.approved_event && !q.rejected && event && event.seq===q.last_seq,'STALE_REQUEST')
      check(assigned(q.person,q.store,q.proposed),'FORBIDDEN')
      const months=locked(event.at,q.proposed)
      check(!months.length || (owner && body.revision===true),'LOCKED')
      for(const m of months) run('UPDATE locks SET revision=revision+1 WHERE company=? AND month=?',c,m.month)
      const seq=append(q.person,q.store,'end',q.proposed,Number(months.length>0))
      run('UPDATE corrections SET approved_event=? WHERE id=? AND company=?',seq,body.id,c)
      result={seq,at:q.proposed}
      run("INSERT INTO notices(company,person,at,message) VALUES(?,?,?,?)",c,q.person,now,'correction:approved:'+body.id)
    } else result=operations(db,c,me,actor.role,now,url,body,manages)
    if(path!=='/geolocation' && path!=='/shifts/generate') {
      const details=Object.fromEntries(['action','person','month','id','starts','ends','state','type','reason','revision']
        .filter(k=>typeof (body as any)[k]==='string'||typeof (body as any)[k]==='number'||typeof (body as any)[k]==='boolean')
        .map(k=>[k,(body as any)[k]]))
      run('INSERT INTO audit(company,actor,store,at,operation,details) VALUES(?,?,?,?,?,?)',
        c,me,typeof body.store==='string'?body.store:null,now,path,JSON.stringify({details,result}))
    } else return result
    run('INSERT INTO receipts VALUES(?,?,?,?,?)',c,me,key,hash,JSON.stringify(result))
    return result
  }

  return async (request:Request,principal:Principal|null,valid=()=>true)=>{
    const reply=(value:unknown,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}})
    if(!principal) return reply({error:'UNAUTHENTICATED'},401)
    if(!['GET','POST'].includes(request.method)) return reply({error:'METHOD'},405)
    const write=request.method==='POST'
    const body=write?await request.json().catch(()=>null):null
    if(write && (!body || typeof body!=='object' || Array.isArray(body))) return reply({error:'INVALID_BODY'},400)
    try {
      db.exec(write?'BEGIN IMMEDIATE':'BEGIN')
      check(valid(),"FORBIDDEN")
      const result=execute(principal,new URL(request.url),body,request.headers.get('Idempotency-Key'))
      db.exec('COMMIT')
      if(typeof result==='string') return new Response(result,{headers:{
        'Content-Type':'text/csv;charset=utf-8','Cache-Control':'no-store','Content-Disposition':'attachment; filename="report.csv"'}})
      return reply(result)
    } catch(err) {
      if(db.isTransaction) db.exec('ROLLBACK')
      if(err instanceof Problem && new URL(request.url).pathname==='/events' &&
        ['LOW_ACCURACY','STALE_FIX','OUTSIDE','PIN_REQUIRED','INVALID_FIX'].includes(err.message)) {
        try {
          run("INSERT INTO audit(company,actor,store,at,operation,details) VALUES(?,?,?,?,'gps.denied',?)",
            principal.company,principal.id,body.store,clock(),JSON.stringify({error:err.message}))
        } catch { return reply({error:'INTERNAL'},500) }
      }
      if(!(err instanceof Problem)) return reply({error:'INTERNAL'},500)
      const code=err.message
      return reply({error:code},code==='FORBIDDEN'?403:code==='NOT_FOUND'?404:
        ['KEY_REUSED','BAD_SEQUENCE','STALE_REQUEST','PENDING','LOCKED','OVERLAP','OPEN','MISSING','REST','WEEKLY_LIMIT','DAILY_LIMIT'].includes(code)?409:422)
    }
  }
}

