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
  for(const path of ['migrations/0001_core','migrations/0002_operations','seeds/dahab','seeds/dahab'])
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
