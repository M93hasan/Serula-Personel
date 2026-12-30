import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { gateway,issueTicket } from '../auth.ts'
import { handler } from '../service.ts'

const start=Date.parse('2027-01-03T07:00Z')
function fixture(t) {
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  for(const path of ['migrations/0001_core','migrations/0002_operations','migrations/0003_ledger','migrations/0004_edge','migrations/0005_review','seeds/dahab','seeds/dahab'])
    db.exec(readFileSync(new URL('../../db/'+path+'.sql',import.meta.url),'utf8'))
  db.exec(`INSERT INTO people(company,id,name,role) VALUES ('DAHAB','o','O','owner'),('DAHAB','m','M','manager'),('DAHAB','e','E','employee'),('DAHAB','x','X','employee');
  INSERT INTO assignments SELECT company,id,'DAH-MEC',0,9000000000000 FROM people;`)
  return db
}
test('seed, invite, session lifecycle, isolation and disabled accounts',async t=>{
  const db=fixture(t)
  assert.equal(db.prepare('SELECT count(*) n FROM stores WHERE verified=0 AND lat IS NULL').get().n,3)
  let now=start
  const serve=gateway(db,()=>now)
  const call=async(path,b?,token='')=>serve(new Request('https://test.invalid'+path,{
    method:b?'POST':'GET',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify(b)}))
  const email='fake@example.test',password='testing-only-000'
  const ticket=issueTicket(db,'DAHAB','e',email,now)
  assert.equal((await call('/auth/redeem',{ticket,password})).status,200)
  assert.equal((await call('/auth/redeem',{ticket,password})).status,401)
  const login=()=>call('/auth/login',{company:'DAHAB',email,password})
  const a=await (await login()).json()
  assert.equal((await (await call('/session',undefined,a.token)).json()).id,'e')
  assert.equal((await call('/auth/logout-all',{},a.token)).status,200)
  assert.equal((await call('/session',undefined,a.token)).status,401)
  const b=await (await login()).json()
  now=b.expires
  assert.equal((await call('/session',undefined,b.token)).status,401)
  db.exec("UPDATE people SET active=0 WHERE id='e'")
  assert.equal((await login()).status,401)
  assert.equal(JSON.stringify(db.prepare('SELECT * FROM accounts').all()).includes(password),false)
})
const store='DAH-MEC', hour=3600000
function client(db,now=start) {
  const serve=handler(db,()=>now)
  let n=0
  return async (path:string,id='m',body?:object,status=200)=>{
    const r=await serve(new Request('https://test.invalid'+path,body?{
      method:'POST',headers:{'Idempotency-Key':now+'-'+(++n)},body:JSON.stringify(body)}:{}),{company:'DAHAB',id})
    const value=await r.json()
    assert.equal(r.status,status,path+' '+JSON.stringify(value))
    return value
  }
}
test('atomic roster, leave approval, private drafts, scope and generation',async t=>{
  const db=fixture(t),call=client(db)
  const s={person:'e',starts:start,ends:start+hour}
  await call('/shifts','e',{store,...s},403)
  await call('/shifts','m',{store,rows:[s,{...s,starts:start+100}]},409)
  assert.equal((await call('/shifts?store='+store)).length,0)
  const q=await call('/leave','e',{store,...s,kind:'paid',reason:'test'})
  const decision={store,id:q.id,type:'leave',action:'approve',reason:'yes'}
  await call('/approvals','e',decision,403)
  await call('/approvals','m',decision)
  await call('/approvals','m',decision,409)
  await call('/shifts','m',{store,...s},422)
  const plan=await call('/shifts/generate','m',{store,date:'2027-01-03',blockMinutes:360})
  assert.equal(plan.proposed.length,14)
  assert.notEqual(plan.proposed[0].person,'e')
  assert.equal((await call('/shifts?store='+store)).length,0)
  const shift={...s,starts:start+hour,ends:start+hour*2}
  await call('/shifts','m',{store,...shift})
  assert.equal((await call('/today','e')).shifts.length,0)
  await call('/shifts','m',{store,...shift,state:'published'})
  assert.equal((await call('/today','e')).shifts.length,1)
  assert.equal((await call('/dashboard/owner','o')).stores.length,3)
  await call('/dashboard/owner','m',undefined,403)
  assert.equal((await call('/notifications','e')).length,2)
  assert.equal((await call('/leave?store='+store,'x')).length,0)
})
test('monthly lock, store settings, people, temporary assignment and scoped GPS',async t=>{
  const db=fixture(t),call=client(db)
  await call('/periods','m',{month:'2026-12'},403)
  await call('/periods','o',{month:'2026-12'})
  await call('/holidays','o',{kind:'closed',name:'test',starts:start-5*86400000,ends:start},409)
  await call('/stores','o',{store:'new',name:'New',lat:0,lon:0,verified:true})
  const {person}=await call('/people','o',{name:'Example'})
  await call('/assignments','o',{store:'new',person,starts:start,ends:start+hour})
  const matches=await call('/geolocation',person,{fix:{sampled:start,lat:0,lon:0,accuracy:5}})
  assert.equal(matches[0].store,'new')
  await call('/dashboard/manager?store=new','m',undefined,403)
  assert.equal((await call('/audit','o')).length,4)
})
test('fixed precision JOD, reversal, duplicate reference and restricted payroll',async t=>{
  const call=client(fixture(t))
  const b={person:'e',store,month:'2027-01',currency:'JOD',scale:3,amount:'101.001',method:'manual',reference:'one',confirmed:true}
  await call('/payroll','o',b)
  const url='/payroll?store='+store+'&month=2027-01&person=e'
  await call(url,'m',undefined,403)
  await call(url,'x',undefined,403)
  const payment={...b,amount:'1.002',reference:'two'}
  const r=await call('/payments','o',payment)
  assert.equal(r.balanceUnits,'99999')
  await call('/payments','o',payment,422)
  await call('/payments','o',{...b,reference:'three',reversal:r.id,note:'mistake'})
  assert.equal((await call(url,'e')).balanceUnits,'101001')
})
test('swap needs both consents and announcements are targeted',async t=>{
  const call=client(fixture(t))
  const starts=start+hour,otherStart=start+3*hour
  for(const [person,time] of [['e',starts],['x',otherStart]] as const)
    await call('/shifts','m',{store,person,starts:time,ends:time+hour,state:'published'})
  const {id}=await call('/shift-swaps','e',{store,other:'x',starts,otherStart,action:'request'})
  await call('/shift-swaps','m',{store,id,action:'approve'},403)
  await call('/shift-swaps','x',{store,id,action:'accept'})
  await call('/shift-swaps','m',{store,id,action:'approve'})
  assert.equal((await call('/today','e')).shifts[0].starts,otherStart)
  const a=await call('/announcements','m',{store,person:'x',message:'test'})
  assert.equal((await call('/announcements','e')).length,0)
  await call('/announcements','x',{id:a.id,action:'read'})
  assert.equal((await call('/announcements','x'))[0].seen,start)
})
test('report clips work, holidays and split breaks to exact range; CSV is scoped',async t=>{
  const db=fixture(t),call=client(db,start+hour*8)
  db.exec(`INSERT INTO shifts VALUES('DAHAB','e','DAH-MEC',${start},${start+hour*5},'published');
    INSERT INTO holidays(company,store,name,kind,starts,ends) VALUES('DAHAB',NULL,'Test','half',${start},${start+hour*3});`)
  for(const [i,action] of ['start','pause','resume','end'].entries())
    db.prepare("INSERT INTO events(company,person,store,action,at,recorded,actor) VALUES('DAHAB','e','DAH-MEC',?,?,?,'e')").run(action,start+(i+1)*hour,start+hour*8)
  const r=(await call('/reports?store='+store,'e'))[0]
  assert.equal(r.net,2*hour)
  assert.equal(r.holidayWork,hour)
  assert.equal(r.late,hour)
  assert.equal(r.early,hour)
  const csv=await handler(db,()=>start)(new Request('https://test.invalid/reports?store='+store+'&format=csv'),{company:'DAHAB',id:'e'})
  assert.equal((await csv.text()).split('\n').length,2)
})
test('snapshot restore validates schema, integrity and foreign keys',async t=>{
  const db=fixture(t)
  const {mkdtempSync,rmSync}=await import('node:fs')
  const {tmpdir}=await import('node:os')
  const root=mkdtempSync(tmpdir()+'/personnel-')
  t.after(()=>rmSync(root,{recursive:true,force:true}))
  db.prepare('VACUUM INTO ?').run(root+'/snapshot.db')
  const snapshot=new DatabaseSync(root+'/snapshot.db',{readOnly:true})
  assert.equal(snapshot.prepare('PRAGMA integrity_check').get().integrity_check,'ok')
  assert.equal(snapshot.prepare('PRAGMA foreign_key_check').all().length,0)
  assert.equal(snapshot.prepare('SELECT count(*) n FROM stores').get().n,3)
  snapshot.close()
})
test('migration runner applies the complete sequence once',async t=>{
  const {migrate}=await import('../local.ts')
  const db=new DatabaseSync(':memory:')
  t.after(()=>db.close())
  migrate(db)
  migrate(db)
  assert.equal(db.prepare('SELECT count(*) n FROM schema_history').get().n,5)
})
test('manual visit and missing break require review; closing requires pay and overtime review',async t=>{
  const db=fixture(t),call=client(db,start+35*24*hour)
  for(const [kind,starts,ends] of [['visit',start,start+hour*5],['break',start+hour,start+2*hour]]) {
    const {id}=await call('/amendments','e',{store,kind,starts,ends,reason:'omitted'})
    await call('/amendments','e',{store,id,action:'approve',reason:'ok'},403)
    await call('/amendments','m',{store,id,action:'approve',reason:'ok'})
  }
  assert.equal((await call('/reports?store='+store,'e'))[0].net,4*hour)
  const month='2027-01'
  assert.equal((await call('/periods','o',{month},422)).error,'MISSING_PAYROLL')
  await call('/payroll','o',{month,store,person:'e',method:'manual',confirmed:true,currency:'JOD',scale:3,amount:'5',reference:'ex'})
  assert.equal((await call('/periods','o',{month},422)).error,'OVERTIME')
  await call('/periods','o',{month,overtimeReviewed:true,reason:'reviewed'})
  assert.equal(db.prepare('SELECT count(*) n FROM period_snapshots').get().n,1)
  await call('/amendments','e',{store,kind:'visit',starts:start,ends:start+hour,reason:'test'},409)
})
test('live web contract scopes the owner list, status and open break duration',async t=>{
  const db=fixture(t)
  const call=client(db)
  assert.equal((await call('/people?store=','o')).length,4)
  await call('/people?store=','m',undefined,403)
  await call('/people?store=','e',undefined,403)
  db.exec("UPDATE stores SET lat=0,lon=0,verified=1 WHERE id='DAH-MEC'")
  await call('/events','e',{store,action:'start',fix:{lat:0,lon:0,sampled:start,accuracy:1}})
  const later=client(db,start+hour)
  await later('/events','e',{store,action:'pause'})
  const query=client(db,start+hour+30000)
  const today=await query('/today','e')
  assert.equal(today.currentState,'on_break')
  assert.equal(today.totalBreakMs,30000)
  assert.equal((await query('/people?store='+store,'m')).find(p=>p.id==='e').liveStatus,'on_break')
})
