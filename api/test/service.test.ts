import test from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { handler } from '../service.ts'
import { split, sunday, totals, verify, distance } from '../rules.ts'

function fixture(t,path=':memory:') {
  const db=new DatabaseSync(path)
  t.after(()=>db.close())
  db.exec(readFileSync(new URL('../../db/migrations/0001_core.sql',import.meta.url),'utf8'))
  db.exec(readFileSync(new URL('../../db/migrations/0002_operations.sql',import.meta.url),'utf8'))
  db.exec(readFileSync(new URL('../../db/migrations/0003_ledger.sql',import.meta.url),'utf8'))
  for(const m of ["0004_edge","0005_review"]) db.exec(readFileSync(new URL("../../db/migrations/"+m+".sql",import.meta.url),"utf8"))
  db.exec(`
    INSERT INTO companies(id) VALUES ('A'),('B');
    INSERT INTO stores(company,id,name,lat,lon,verified) VALUES
      ('A','one','Test 1',0,0,1),('A','two','Test 2',0,0,0),
      ('A','three','Test 3',0,0,1),('B','one','Other',0,0,1);
    INSERT INTO people(company,id,name,role) VALUES
      ('A','e','E','employee'),('A','m','M','manager'),('A','o','O','owner'),
      ('B','o','Other','owner');
    INSERT INTO assignments VALUES ('A','e','one',0,9000000000000),
      ('A','m','one',0,9000000000000);
  `)
  const serve=handler(db,()=>f.now)
  let n=0
  const f={db,now:Date.parse('2026-12-31T20:00Z'),
    async call(path,body=null,id='e',company='A',key=String(++n),status=200) {
      const res=await serve(new Request('https://test.invalid'+path,body?{
        method:'POST',body:JSON.stringify(body),headers:{'Idempotency-Key':key}}:{}),{company,id})
      const data=await res.json()
      assert.equal(res.status,status,JSON.stringify(data))
      return data
    },
    punch(action='start',store='one') {
      return {action,store,fix:{lat:0,lon:0,accuracy:5,sampled:f.now}}
    }
  }
  return f
}

test('Three stores, tenant and role boundaries, temporary access',async t=>{
  const f=fixture(t)
  assert.equal((await f.call('/stores',null,'o')).length,3)
  assert.equal((await f.call('/session',null,'m')).payroll,false)
  assert.deepEqual(await f.call('/people?store=one'),[{id:'e',name:'E'}])
  await f.call('/timesheet?store=one&person=m',null,'e','A','x',403)
  await f.call('/people?store=two',null,'m','A','x',403)
  await f.call('/events',f.punch(),'e','B','x',403)
  f.db.prepare("INSERT INTO assignments VALUES('A','e','two',?,?)").run(f.now,f.now+1)
  assert.equal((await f.call('/events',f.punch('start','two'),'e','A','x',422)).error,'PIN_REQUIRED')
  f.now++
  await f.call('/events',f.punch('start','two'),'e','A','x',403)
})
test('GPS radius inclusive, age and accuracy',()=>{
  const site={lat:0,lon:0,radius:50,verified:1}
  const fix={lat:0.001,lon:0,sampled:0,accuracy:5}
  site.radius=distance(site,fix)
  verify(site,fix,60000)
  verify(site,{...fix,lat:0},0)
  assert.throws(()=>verify(site,{...fix,lat:0.002},0),/OUTSIDE/)
  assert.throws(()=>verify(site,fix,60001),/STALE_FIX/)
  assert.throws(()=>verify(site,{...fix,accuracy:31},0),/LOW_ACCURACY/)
})
test('Parallel retries, invalid transitions and changed payload',async t=>{
  const f=fixture(t)
  const post=()=>f.call('/events',f.punch(),'e','A','same')
  const [a,b]=await Promise.all([post(),post()])
  assert.deepEqual(a,b)
  assert.equal(f.db.prepare('SELECT count(*) n FROM events').get().n,1)
  f.now++
  assert.equal((await f.call('/events',f.punch('pause'),'e','A','same',409)).error,'KEY_REUSED')
  for(const action of ['start','resume']) await f.call('/events',f.punch(action),'e','A',action,409)
})
for(const locked of [false,true]) test('Missing exit, approval, monthly split and audit. Lock '+locked,async t=>{
  const f=fixture(t)
  for(const action of ['start','pause','resume']) {
    await f.call('/events',f.punch(action))
    f.now+=1200000
  }
  f.now+=1800000
  const q=await f.call('/corrections',{proposed:f.now,reason:'Unutuldu'})
  await f.call('/approve',q,'o','B','x',403)
  await f.call('/approve',q,'e','A','x',403)
  if(locked) {
    f.db.exec("INSERT INTO locks VALUES('A','2026-12',0)")
    await f.call('/approve',q,'m','A','x',409)
    await f.call('/approve',{...q,revision:true},'o')
    assert.equal(f.db.prepare('SELECT revision FROM locks').get().revision,1)
  } else await f.call('/approve',q,'m')
  await f.call('/approve',q,'m','A','again',409)
  const path='/timesheet?store=one&person=e'
  const sheet=await f.call(path,null,'o')
  assert.equal(sheet.incomplete,false)
  assert.deepEqual(sheet.work,{'2026-12-31':2400000,'2027-01-01':1800000})
  assert.equal(sheet.breaks['2026-12-31'],1200000)
  assert.deepEqual(sheet.events.map(e=>e.actor),['e','e','e',locked?'o':'m'])
  assert.deepEqual((await f.call(path,null,'o','B')).events,[])
})
test('Sunday, midnight, split shifts, leave, breaks, partial holiday and overlap',()=>{
  const starts=Date.parse('2026-12-26T20:30Z')
  assert.equal(sunday(starts+1800000),'2026-12-27')
  assert.deepEqual(split({starts,ends:starts+3600000}),{'2026-12-26':1800000,'2026-12-27':1800000})
  const span=(starts,ends)=>({starts,ends})
  const r=totals([span(0,5),span(6,10)],[
    {...span(0,3),kind:'work'},{...span(3,4),kind:'paidBreak'},
    {...span(4,5),kind:'unpaidBreak'},{...span(6,8),kind:'paidLeave'},
    {...span(8,10),kind:'unpaidLeave'}],[span(1,6)])
  assert.deepEqual(r,{planned:9,work:3,paidBreak:1,unpaidBreak:1,paidLeave:2,unpaidLeave:2,holidayWork:2})
  assert.throws(()=>totals([span(0,5),span(4,6)],[]),/OVERLAP/)
})

import {Worker} from 'node:worker_threads'
import {once} from 'node:events'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'

test('Two independent SQLite connections commit one event',async t=>{
  const dir=mkdtempSync(join(tmpdir(),'personnel-'))
  const path=join(dir,'race.sqlite')
  const {db}=fixture(t,path)
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const gate=new Int32Array(new SharedArrayBuffer(4))
  const workers=[1,2].map(()=>new Worker(new URL('./race.mjs',import.meta.url),
    {workerData:{path,gate:gate.buffer}}))
  await Promise.all(workers.map(w=>once(w,'message')))
  const results=workers.map(w=>once(w,'message'))
  Atomics.store(gate,0,1)
  Atomics.notify(gate,0)
  for(const [result] of await Promise.all(results)) assert.deepEqual(result,{seq:1,at:1000})
  assert.equal(db.prepare('SELECT count(*) n FROM events').get().n,1)
})

