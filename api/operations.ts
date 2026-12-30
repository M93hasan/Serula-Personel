import { report } from './reports.ts'
import { ledger } from './ledger.ts'
import type { DatabaseSync,SQLInputValue } from 'node:sqlite'
import { check,day,Problem,verify,distance } from './rules.ts'
import { conflict,propose,midnight,minute,dateMs } from './roster.ts'
import type { Span } from './rules.ts'

const label=(x:unknown,max=120):x is string=>typeof x==='string' && !!x.trim() && x.length<=max
const integer=(x:number,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max
const span=(s:Span)=>integer(s.starts)&&integer(s.ends,s.starts+1,4102444800000)
const hours=(h:number[][])=>Array.isArray(h)&&h.length===7&&h.every(x=>x===null||
  Array.isArray(x)&&x.length===2&&integer(x[0],0,1439)&&integer(x[1],x[0]+1,1440))

export function operations(db:DatabaseSync,c:string,me:string,role:string,now:number,url:URL,
  b:Record<string,any>|null,manages:(id:string)=>boolean) {
  const all=(sql:string,...args:SQLInputValue[])=>db.prepare(sql).all(c,...args) as Record<string,any>[]
  const one=(sql:string,...args:SQLInputValue[])=>all(sql,...args)[0]
  const run=(sql:string,...args:SQLInputValue[])=>db.prepare(sql).run(c,...args)
  const path=url.pathname, owner=role==='owner'
  const store=b?.store??url.searchParams.get('store')
  const site=label(store)?one('SELECT * FROM stores WHERE company=? AND id=?',store):null
  const cfg=one('SELECT * FROM companies WHERE id=?')
  const manager=!!site && manages(store)
  const assigned=(person:string,s:Span)=>!!one('SELECT 1 FROM assignments WHERE company=? AND person=? AND store=? AND starts<=? AND ends>=?',person,store,s.starts,s.ends)
  const access=!!site && (manager || assigned(me,{starts:now,ends:now+1}))
  const notify=(id:string,message:string)=>run('INSERT INTO notices(company,person,at,message) VALUES(?,?,?,?)',id,now,message)
  const unlocked=(s:Span)=>{
    check(span(s),'RANGE')
    check(!one('SELECT 1 FROM locks WHERE company=? AND month BETWEEN ? AND ?',day(s.starts).slice(0,7),day(s.ends-1).slice(0,7)),'LOCKED')
  }
  const scope=[store,Number(manager),me] as const
  const visible='company=? AND store=? AND (? OR person=?)'
  const pending=()=>({
    amendments:all("SELECT * FROM amendments WHERE "+visible+" AND status='pending'",...scope),
    leave:all('SELECT * FROM requests WHERE '+visible+" AND status='pending'",...scope),
    corrections:all('SELECT * FROM corrections WHERE '+visible+' AND approved_event IS NULL AND superseded IS NULL AND rejected IS NULL',...scope)
  })
  const today=day(now), start=midnight(today), end=midnight(day(start+dateMs+3600000))
  const policy=(from:number,to:number)=>({
    assigned,rest:cfg.rest_minutes,
    shifts:all("SELECT * FROM shifts WHERE company=? AND state!='cancelled' AND starts<? AND ends>?",to+8*dateMs,from-8*dateMs) as any[],
    absences:all("SELECT * FROM requests WHERE company=? AND status='approved' AND starts<? AND ends>?",to,from) as any[],
    closures:all("SELECT * FROM holidays WHERE company=? AND (store IS NULL OR store=?) AND kind='closed' AND starts<? AND ends>?",store,to,from) as any[]
  })
  if(path==='/amendments') {
    check(access,'FORBIDDEN')
    if(!b) return all('SELECT * FROM amendments WHERE '+visible+' ORDER BY id DESC',...scope)
    if(!b.action) {
      unlocked(b as Span)
      check(['visit','break'].includes(b.kind)&&label(b.reason,500)&&b.ends<=now&&
        b.ends-b.starts<=dateMs&&assigned(me,b as Span),'AMENDMENT')
      check(!one("SELECT 1 FROM amendments WHERE company=? AND person=? AND starts=? AND status='pending'",me,b.starts),'PENDING')
      return {id:run('INSERT INTO amendments(company,person,store,starts,ends,kind,reason) VALUES(?,?,?,?,?,?,?)',
        me,store,b.starts,b.ends,b.kind,b.reason).lastInsertRowid}
    }
    check(manager&&integer(b.id)&&label(b.reason,500)&&['approve','reject'].includes(b.action),'FORBIDDEN')
    const q=one('SELECT * FROM amendments WHERE company=? AND store=? AND id=?',store,b.id)
    check(q&&q.person!==me,'FORBIDDEN')
    check(q.status==='pending','STALE_REQUEST')
    const status=b.action==='approve'?'approved':'rejected'
    if(status==='approved') {
      unlocked(q as Span)
      check(assigned(q.person,q as Span),'ASSIGNMENT')
      const prev=one('SELECT action,store FROM events WHERE company=? AND person=? AND at<? ORDER BY at DESC LIMIT 1',q.person,q.starts)
      const following=one('SELECT action,store FROM events WHERE company=? AND person=? AND at>? ORDER BY at LIMIT 1',q.person,q.ends)
      check(!one('SELECT 1 FROM events WHERE company=? AND person=? AND at BETWEEN ? AND ?',q.person,q.starts,q.ends),'OVERLAP')
      const visit=q.kind==='visit'
      check(visit?(!prev||prev.action==='end')&&(!following||following.action==='start'):
        prev&&prev.store===store&&['start','resume'].includes(prev.action)&&
        (!following||following.store===store&&['pause','end'].includes(following.action)),'BAD_SEQUENCE')
      check(!one("SELECT 1 FROM requests WHERE company=? AND person=? AND status='approved' AND starts<? AND ends>?",q.person,q.ends,q.starts),'LEAVE')
      for(const [action,at] of [[visit?'start':'pause',q.starts],[visit?'end':'resume',q.ends]]) {
        const seq=run('INSERT INTO events(company,person,store,action,at,recorded,actor,revision) VALUES(?,?,?,?,?,?,?,1)',
          q.person,store,action,at,now,me).lastInsertRowid
        if(!following) db.prepare('UPDATE corrections SET superseded=? WHERE company=? AND person=? AND superseded IS NULL AND rejected IS NULL AND approved_event IS NULL').run(seq,c,q.person)
      }
    }
    db.prepare('UPDATE amendments SET status=?,reviewer=?,decision=? WHERE company=? AND id=?').run(status,me,b.reason,c,q.id)
    notify(q.person,'amendment:'+status+':'+q.id)
    return {id:q.id,status}
  }
  if(path==='/announcements') {
    const list=()=>all(`SELECT a.*,s.at AS seen FROM (SELECT * FROM announcements WHERE company=?) a LEFT JOIN seen s
      ON a.id=s.announcement AND a.company=s.company AND s.person=?
      WHERE a.archived=0 AND a.publish<=? AND (a.person IS NULL OR a.person=?)
      AND (a.store IS NULL OR EXISTS(SELECT 1 FROM assignments x WHERE x.company=a.company AND
      x.person=? AND x.store=a.store AND x.starts<=? AND x.ends>?)) ORDER BY publish DESC`,me,now,me,me,now,now)
    if(!b) return list()
    if(b.action==='read') {
      check(list().some(x=>x.id===b.id),'FORBIDDEN')
      run('INSERT OR IGNORE INTO seen VALUES(?,?,?,?)',me,b.id,now)
      return {id:b.id}
    }
    if(b.action==='archive') {
      check(integer(b.id)&&owner,'FORBIDDEN')
      run('UPDATE announcements SET archived=1 WHERE company=? AND id=?',b.id)
      return {id:b.id}
    }
    check(owner||manager,'FORBIDDEN')
    check(label(b.message,2000)&&integer(b.publish??now)&&(!store||site),'ANNOUNCEMENT')
    if(b.person!=null) check(label(b.person)&& (owner||assigned(b.person,{starts:now,ends:now+1})),'FORBIDDEN')
    return {id:run('INSERT INTO announcements(company,actor,store,person,message,publish) VALUES(?,?,?,?,?,?)',
      me,store??null,b.person??null,b.message,b.publish??now).lastInsertRowid}
  }
  if(['/payroll','/payments','/advances'].includes(path)) {
    check(access,'FORBIDDEN')
    return ledger(db,c,me,owner,manager,store,now,url,b)
  }
  if(path==='/shift-swaps') {
    check(access,'FORBIDDEN')
    if(!b) return all('SELECT * FROM swaps WHERE company=? AND store=? AND (? OR person=? OR other=?)',...scope,me)
    const shift=(id:string,t:number)=>one("SELECT * FROM shifts WHERE company=? AND person=? AND store=? AND starts=? AND state='published'",id,store,t)
    if(b.action==='request') {
      check(label(b.other)&&b.other!==me&&integer(b.starts,now+1)&&integer(b.otherStart,now+1),'SWAP')
      const a=shift(me,b.starts),z=shift(b.other,b.otherStart)
      check(a&&z,'SWAP')
      unlocked(a as Span)
      unlocked(z as Span)
      const id=run("INSERT INTO swaps(company,store,person,other,starts,ends,other_start,other_end,status) VALUES(?,?,?,?,?,?,?,?,'pending')",
        store,me,b.other,a.starts,a.ends,z.starts,z.ends).lastInsertRowid
      notify(b.other,'swap:'+id)
      return {id,status:'pending'}
    }
    check(integer(b.id),'SWAP')
    const q=one('SELECT * FROM swaps WHERE company=? AND store=? AND id=?',store,b.id)
    check(q&&((q.status==='pending'&&q.other===me&&['accept','reject'].includes(b.action))||
      (q.status==='accepted'&&manager&&![q.person,q.other].includes(me)&&['approve','reject'].includes(b.action))),'FORBIDDEN')
    const status=b.action==='reject'?'rejected':b.action==='accept'?'accepted':'approved'
    if(status==='approved') {
      const a=shift(q.person,q.starts),z=shift(q.other,q.other_start)
      check(a&&z&&a.ends===q.ends&&z.ends===q.other_end&&Math.min(a.starts,z.starts)>now,'STALE_REQUEST')
      for(const s of [a,z]) {
        unlocked(s as Span)
        run('DELETE FROM shifts WHERE company=? AND person=? AND starts=?',s.person,s.starts)
      }
      for(const [s,id] of [[a,q.other],[z,q.person]]) {
        const p=one('SELECT * FROM people WHERE company=? AND id=? AND active=1',id)
        check(p,'PERSON')
        const why=conflict(p as any,s,policy(s.starts,s.ends))
        if(why) throw new Problem(why)
        check(!one('SELECT 1 FROM shifts WHERE company=? AND person=? AND starts=?',id,s.starts),'OVERLAP')
        run("INSERT INTO shifts VALUES(?,?,?,?,?,'published')",id,store,s.starts,s.ends)
      }
    }
    db.prepare('UPDATE swaps SET status=? WHERE company=? AND id=?').run(status,c,q.id)
    for(const id of [q.person,q.other]) notify(id,'swap:'+status+':'+q.id)
    return {id:q.id,status}
  }
  if(!b) {
    if(path==='/companies'||path==='/settings') return {...cfg,zone:'Asia/Amman',weekStarts:0}
    if(path==='/notifications') return all('SELECT * FROM notices WHERE company=? AND person=? AND at<=? ORDER BY id DESC LIMIT 100',me,now)
    if(path==='/audit') return all('SELECT * FROM audit WHERE company=? AND (actor=? OR ?) ORDER BY id DESC LIMIT 100',me,Number(owner))
    if(path==='/periods') { check(owner,'FORBIDDEN'); return all('SELECT * FROM locks WHERE company=?') }
    if(path==='/dashboard/owner') {
      check(owner,'FORBIDDEN')
      const stores=all('SELECT id,name,active FROM stores WHERE company=?')
      const people=one('SELECT count(*) total,sum(active) active FROM people WHERE company=?')
      return {stores:stores.map(s=>({...s,...summary(s.id,true)})),people,date:today}
    }
    check(access,'FORBIDDEN')
    if(path==='/dashboard/manager'||path==='/dashboard/employee') {
      check(path.endsWith('/employee')||manager,'FORBIDDEN')
      return {...summary(store,path.endsWith('/manager')),date:today,
        unread:one('SELECT count(*) n FROM notices WHERE company=? AND person=? AND seen IS NULL AND at<=?',me,now).n}
    }
    if(path==='/assignments') return all('SELECT * FROM assignments WHERE '+visible,...scope)
    if(path==='/approvals') return pending()
    if(path==='/leave') return all('SELECT * FROM requests WHERE '+visible+' ORDER BY starts DESC',...scope)
    if(path==='/holidays') return all('SELECT * FROM holidays WHERE company=? AND (store IS NULL OR store=?) ORDER BY starts',store)
    if(path==='/shifts') return all("SELECT * FROM shifts WHERE company=? AND store=? AND (? OR (person=? AND state='published')) ORDER BY starts",...scope)
    throw new Problem('NOT_FOUND')
  }
  function summary(id:string,team:boolean) {
    const args=[id,Number(team),me] as const
    const shifts=all("SELECT * FROM shifts WHERE "+visible+" AND state='published' AND starts<? AND ends>?",...args,end,start)
    const events=all('SELECT person,action,at FROM events WHERE '+visible+' AND (person,at) IN (SELECT person,max(at) FROM events WHERE company=? GROUP BY person) AND action!=\'end\'',...args,c)
    const leave=all("SELECT person FROM requests WHERE "+visible+" AND status='approved' AND starts<=? AND ends>?",...args,now,now)
    const missing=shifts.filter(s=>s.starts<now&&!one("SELECT 1 FROM events WHERE company=? AND person=? AND store=? AND action='start' AND at>=? AND at<?",s.person,id,s.starts,s.ends))
    const waiting=one("SELECT count(*) n FROM requests WHERE "+visible+" AND status='pending'",...args).n+
      one('SELECT count(*) n FROM corrections WHERE '+visible+' AND rejected IS NULL AND approved_event IS NULL AND superseded IS NULL',...args).n
    return {shifts,events,leave,missing,waiting,working:events.filter(x=>x.action!=='pause').length,onBreak:events.filter(x=>x.action==='pause').length}
  }
  if(path==='/settings'||path==='/companies') {
    check(owner,'FORBIDDEN')
    check(label(b.name)&&integer(b.restMinutes,0,10080)&&(!b.currency||/^[A-Z]{3}$/.test(b.currency)),'SETTINGS')
    db.prepare('UPDATE companies SET name=?,currency=?,rest_minutes=? WHERE id=?').run(b.name,b.currency||null,b.restMinutes,c)
    return {id:c}
  }
  if(path==='/stores') {
    check(owner,'FORBIDDEN')
    check(label(store)&&label(b.name),'STORE')
    const x={radius:50,accuracy:30,age:60000,minimum:1,active:1,...site,...b}
    const pinChanged=x.lat!==site?.lat||x.lon!==site?.lon
    const verified=b.verified===true?1:b.verified===false||pinChanged?0:site?.verified??0
    check(integer(x.radius,1,10000)&&integer(x.age,1,600000)&&integer(x.accuracy,1,1000)&&integer(x.minimum,1,500)&&
      integer(x.active,0,1)&&(!b.hours||hours(b.hours))&&(!verified||
      (Number.isFinite(x.lat)&&Math.abs(x.lat)<=90&&Number.isFinite(x.lon)&&Math.abs(x.lon)<=180)),'STORE')
    if(!x.active) check(!one("SELECT 1 FROM events WHERE company=? AND store=? AND action!='end' AND (person,at) IN (SELECT person,max(at) FROM events WHERE company=? GROUP BY person)",store,c),'OPEN')
    run(`INSERT INTO stores(company,id,name,lat,lon,verified,radius,accuracy,age,active,minimum,address,map,hours)
      VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(company,id) DO UPDATE SET name=excluded.name,
      lat=excluded.lat,lon=excluded.lon,verified=excluded.verified,radius=excluded.radius,accuracy=excluded.accuracy,
      age=excluded.age,active=excluded.active,minimum=excluded.minimum,address=excluded.address,map=excluded.map,hours=excluded.hours`,
      store,b.name,x.lat??null,x.lon??null,verified,x.radius,x.accuracy,x.age,x.active,x.minimum,x.address??null,x.map??null,b.hours?JSON.stringify(b.hours):site?.hours??null)
    return {store,verified}
  }
  if(path==='/people') {
    check(owner,'FORBIDDEN')
    const id=b.person??crypto.randomUUID()
    check(label(id)&&label(b.name)&&id!==me,'PERSON')
    const old=one('SELECT * FROM people WHERE company=? AND id=?',id)
    check(!old||old.role!=='owner','FORBIDDEN')
    const x={role:'employee',active:1,payroll:0,...old,...b}
    check(['employee','manager'].includes(x.role)&&integer(x.active,0,1)&&integer(x.payroll,0,1)&&
      [x.weekly,x.daily,x.allowance].every(v=>v==null||integer(v)),'PERSON')
    const profile=Object.fromEntries(['email','phone','photo','position','joined','left'].filter(k=>label(b[k],500)).map(k=>[k,b[k]]))
    run(`INSERT INTO people(company,id,name,role,active,payroll,profile,weekly,daily,allowance) VALUES(?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(company,id) DO UPDATE SET name=excluded.name,role=excluded.role,active=excluded.active,
      payroll=excluded.payroll,profile=excluded.profile,weekly=excluded.weekly,daily=excluded.daily,allowance=excluded.allowance`,
      id,b.name,x.role,x.active,x.payroll,JSON.stringify({...JSON.parse(old?.profile??'{}'),...profile}),x.weekly??null,x.daily??null,x.allowance??null)
    if(!x.active||old?.role!==x.role) {
      run('DELETE FROM sessions WHERE company=? AND person=?',id)
      run('DELETE FROM tickets WHERE company=? AND person=?',id)
    }
    return {person:id}
  }
  if(path==='/notifications') {
    check(integer(b.id),'INVALID_ID')
    db.prepare('UPDATE notices SET seen=coalesce(seen,?) WHERE company=? AND person=? AND id=?').run(now,c,me,b.id)
    return {id:b.id}
  }
  if(path==='/geolocation') {
    const sites=all('SELECT s.* FROM stores s JOIN assignments a ON a.company=s.company AND a.store=s.id WHERE s.company=? AND a.person=? AND s.active=1 AND a.starts<=? AND a.ends>?',me,now,now)
    const matches=[]
    for(const s of sites) {
      try { verify(s as any,b.fix,now) } catch(e) { if(e instanceof Problem) continue; throw e }
      matches.push({store:s.id,meters:distance(s as any,b.fix)})
    }
    return matches.sort((a,b)=>a.meters-b.meters)
  }
  if(path==='/assignments') {
    check(owner && site?.active,'FORBIDDEN')
    check(label(b.person)&&one('SELECT 1 FROM people WHERE company=? AND id=? AND active=1',b.person),'PERSON')
    unlocked(b as Span)
    if(b.fromStore!=null) {
      check(label(b.fromStore)&&b.fromStore!==store&&b.starts>=now,'TRANSFER')
      check(!one("SELECT 1 FROM shifts WHERE company=? AND person=? AND store=? AND state!='cancelled' AND ends>?",b.person,b.fromStore,b.starts),'OVERLAP')
      check(!one("SELECT 1 FROM events WHERE company=? AND person=? AND store=? AND action!='end' AND at=(SELECT max(at) FROM events WHERE company=? AND person=?)",b.person,b.fromStore,c,b.person),'OPEN')
      const closed=db.prepare('UPDATE assignments SET ends=? WHERE company=? AND person=? AND store=? AND starts<? AND ends>?').run(b.starts,c,b.person,b.fromStore,b.starts,b.starts)
      check(closed.changes===1,'ASSIGNMENT')
    }
    check(!one('SELECT 1 FROM assignments WHERE company=? AND person=? AND store=? AND starts<? AND ends>?',b.person,store,b.ends,b.starts),'OVERLAP')
    run('INSERT INTO assignments VALUES(?,?,?,?,?)',b.person,store,b.starts,b.ends)
    return {person:b.person,store}
  }
  if(path==='/periods') {
    check(owner,'FORBIDDEN')
    check(label(b.month)&&/^\d{4}-\d\d$/.test(b.month),'DATE')
    const from=midnight(b.month+'-01'),to=midnight(day(from+32*dateMs).slice(0,7)+'-01')
    check(now>=to,'OPEN')
    check(!one("SELECT 1 FROM requests WHERE company=? AND starts<? AND ends>? AND status='pending'",to,from)&&
      !one("SELECT 1 FROM corrections WHERE company=? AND proposed>=? AND proposed<=? AND approved_event IS NULL AND rejected IS NULL AND superseded IS NULL",from,to),'PENDING')
    check(!one("SELECT 1 FROM events WHERE company=? AND action!='end' AND (person,at) IN (SELECT person,max(at) FROM events WHERE company=? AND at<? GROUP BY person)",c,to),'OPEN')
    check(!one(`SELECT 1 FROM shifts s WHERE company=? AND starts<? AND ends>? AND state='published'
      AND NOT EXISTS(SELECT 1 FROM events e WHERE e.company=s.company AND e.person=s.person AND e.store=s.store AND action='start' AND at>=s.starts AND at<s.ends)`,to,from),'MISSING')
    check(!one('SELECT 1 FROM locks WHERE company=? AND month=?',b.month),'LOCKED')
    check(!one("SELECT 1 FROM amendments WHERE company=? AND status='pending' AND starts<? AND ends>?",to,from),'PENDING')
    const participants=all(`SELECT DISTINCT person,store FROM events WHERE company=? AND at>=? AND at<?
      UNION SELECT person,store FROM requests WHERE company=? AND status='approved' AND starts<? AND ends>?`,from,to,c,to,from)
    const summary=participants.map(({person,store})=>{
      const pay=one("SELECT id,currency,scale,units FROM ledger WHERE company=? AND person=? AND store=? AND month=? AND kind='payroll'",person,store,b.month)
      check(pay,'MISSING_PAYROLL')
      const actual=report(db,c,person,store,{starts:from,ends:to},now)
      check(!actual.outsidePlan||(b.overtimeReviewed===true&&label(b.reason,500)),'OVERTIME')
      return {person,store,pay,actual}
    })
    run('INSERT INTO locks(company,month) VALUES(?,?)',b.month)
    run('INSERT INTO period_snapshots VALUES(?,?,0,?,?,?)',b.month,me,now,JSON.stringify(summary))
    return {month:b.month,revision:0}
  }
  if(path==='/holidays') {
    check(owner && (!store||site),'FORBIDDEN')
    unlocked(b as Span)
    check(label(b.name)&&['public','religious','ramadan','closed','half'].includes(b.kind),'HOLIDAY')
    return {id:run('INSERT INTO holidays(company,store,name,kind,starts,ends) VALUES(?,?,?,?,?,?)',store??null,b.name,b.kind,b.starts,b.ends).lastInsertRowid}
  }
  check(access && site?.active,'FORBIDDEN')
  if(path==='/leave') {
    unlocked(b as Span)
    check(label(b.reason,500)&&label(b.kind,50)&&assigned(me,b as Span),'LEAVE')
    check(!one("SELECT 1 FROM requests WHERE company=? AND person=? AND status IN ('pending','approved') AND starts<? AND ends>?",me,b.ends,b.starts),'OVERLAP')
    const id=run('INSERT INTO requests(company,person,store,kind,starts,ends,reason) VALUES(?,?,?,?,?,?,?)',me,store,b.kind,b.starts,b.ends,b.reason).lastInsertRowid
    return {id,status:'pending'}
  }
  if(path==='/approvals') {
    check(integer(b.id)&&label(b.reason,500),'DECISION')
    if(b.type==='correction') {
      check(manager&&b.action==='reject','FORBIDDEN')
      const q=one('SELECT * FROM corrections WHERE company=? AND store=? AND id=?',store,b.id)
      check(q&&q.person!==me,'FORBIDDEN')
      check(!q.approved_event&&!q.superseded&&!q.rejected,'STALE_REQUEST')
      db.prepare('UPDATE corrections SET rejected=? WHERE company=? AND id=?').run(b.reason,c,b.id)
      notify(q.person,'correction:rejected:'+b.id)
      return {id:b.id,status:'rejected'}
    }
    const q=one('SELECT * FROM requests WHERE company=? AND store=? AND id=?',store,b.id)
    check(q && b.type==='leave' && (b.action==='cancel'?q.person===me:
      manager&&q.person!==me&&['approve','reject'].includes(b.action)),'FORBIDDEN')
    check(q.status==='pending'||(q.status==='approved'&&b.action==='cancel'&&now<q.starts),'STALE_REQUEST')
    unlocked(q as Span)
    const status=b.action==='approve'?'approved':b.action==='cancel'?'cancelled':'rejected'
    if(status==='approved') {
      check(assigned(q.person,q as Span),'ASSIGNMENT')
      check(!one("SELECT 1 FROM shifts WHERE company=? AND person=? AND starts<? AND ends>? AND state!='cancelled'",q.person,q.ends,q.starts),'OVERLAP')
      if(q.kind==='annual') {
        const allowance=one('SELECT allowance FROM people WHERE company=? AND id=?',q.person).allowance
        const used=one("SELECT coalesce(sum(ends-starts),0) n FROM requests WHERE company=? AND person=? AND kind='annual' AND status='approved'",q.person).n
        check(allowance!=null&&used+q.ends-q.starts<=allowance*minute,'ALLOWANCE')
      }
    }
    db.prepare('UPDATE requests SET status=?,decision=?,reviewer=? WHERE company=? AND id=?').run(status,b.reason,me,c,b.id)
    notify(q.person,'leave:'+status+':'+q.id)
    return {id:b.id,status}
  }
  check(manager,'FORBIDDEN')
  if(path==='/shifts/generate') {
    const from=midnight(b.date)
    check(new Date(b.date).getUTCDay()===0&&integer(b.blockMinutes,30,1440)&&site.hours,'PLAN')
    const windows=[]
    for(const [i,h] of JSON.parse(site.hours).entries()) {
      if(!h) continue
      const t=midnight(day(from+i*dateMs+6*3600000))
      windows.push({starts:t+h[0]*minute,ends:t+h[1]*minute})
    }
    const people=all('SELECT DISTINCT p.id,p.daily,p.weekly FROM people p JOIN assignments a ON a.company=p.company AND a.person=p.id WHERE p.company=? AND p.active=1 AND a.store=? AND a.starts<? AND a.ends>? ORDER BY p.id',store,from+7*dateMs,from)
    check(windows.length,'PLAN')
    return propose(store,people as any[],windows,site.minimum,b.blockMinutes,policy(from,from+7*dateMs))
  }
  if(path==='/shifts') {
    const rows=b.rows??[b]
    check(Array.isArray(rows)&&rows.length>0&&rows.length<=200,'PLAN')
    for(const s of rows) {
      check(s&&label(s.person)&&integer(s.starts),'PLAN')
      const old=one('SELECT * FROM shifts WHERE company=? AND person=? AND starts=?',s.person,s.starts)
      check(!old||old.store===store,'OVERLAP')
      if(old) unlocked(old as Span)
      const state=s.state??'draft'
      check(['draft','published','cancelled'].includes(state)&& (state!=='cancelled'||old),'PLAN')
      unlocked(s)
      check(s.ends-s.starts<=dateMs,'RANGE')
      const p=one('SELECT * FROM people WHERE company=? AND id=? AND active=1',s.person)
      check(p,'PERSON')
      if(old) run('DELETE FROM shifts WHERE company=? AND person=? AND starts=?',s.person,s.starts)
      if(state!=='cancelled') {
        const why=conflict(p as any,s,policy(s.starts,s.ends))
        if(why) throw new Problem(why)
      }
      run('INSERT INTO shifts VALUES(?,?,?,?,?,?)',s.person,store,s.starts,s.ends,state)
      if(state==='published'||old?.state==='published') notify(s.person,'shift:'+state+':'+s.starts)
    }
    return {saved:rows.length}
  }
  throw new Problem('NOT_FOUND')
}
