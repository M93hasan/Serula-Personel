import type { DatabaseSync } from 'node:sqlite'
import { check } from './rules.ts'

export function units(amount:string,scale:number) {
  check(typeof amount==='string' && /^\d{1,11}(\.\d{1,4})?$/.test(amount) &&
    Number.isInteger(scale)&&scale>=0&&scale<=4,'AMOUNT')
  const [whole,fraction='']=amount.split('.')
  check(fraction.length<=scale,'PRECISION')
  const value=Number(whole+fraction.padEnd(scale,'0'))
  check(value>0&&Number.isSafeInteger(value),'AMOUNT')
  return value
}
// Amounts are manually confirmed amounts, not statutory payroll calculations.
export function ledger(db:DatabaseSync,c:string,me:string,owner:boolean,manager:boolean,store:string,
  now:number,url:URL,b:Record<string,any>|null) {
  const person=b?.person??url.searchParams.get('person')??me
  const month=b?.month??url.searchParams.get('month')
  check(typeof month==='string'&&/^20\d\d-(0[1-9]|1[0-2])$/.test(month)&&typeof person==='string','PERIOD')
  const privileged=owner||(manager&&db.prepare('SELECT payroll FROM people WHERE company=? AND id=?').get(c,me)?.payroll===1)
  check(b?owner:privileged||person===me,'FORBIDDEN')
  const args=[c,person,store,month]
  const rows=()=>db.prepare('SELECT * FROM ledger WHERE company=? AND person=? AND store=? AND month=? ORDER BY id').all(...args)
  const history=rows()
  const balance=(entries:typeof history)=>entries.reduce((n,r)=>n+(r.kind==='payroll'?1n:-1n)*BigInt(Number(r.units)),0n)
  if(!b) return {entries:history,balanceUnits:balance(history).toString(),calculated:false}
  check(!db.prepare('SELECT 1 FROM locks WHERE company=? AND month=?').get(c,month),'LOCKED')
  check(db.prepare('SELECT 1 FROM assignments WHERE company=? AND person=? AND store=?').get(c,person,store),'ASSIGNMENT')
  check(typeof b.reference==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(b.reference),'REFERENCE')
  check(!db.prepare('SELECT 1 FROM ledger WHERE company=? AND reference=?').get(c,b.reference),'DUPLICATE')
  const kind=url.pathname.slice(1)
  const prior=history.find(r=>r.id===b.reversal)
  let value:number
  if(b.reversal!=null) {
    check(prior && prior.kind===kind && kind!=='payroll' && !prior.reversal &&
      !history.some(r=>r.reversal===prior.id) && typeof b.note==='string' && b.note.trim(),'REVERSAL')
    value=-Number(prior.units)
  } else {
    check(kind!=='payroll'||(!history.some(r=>r.kind==='payroll')&&b.confirmed===true),'PAYROLL')
    value=units(b.amount,b.scale)
  }
  check(typeof b.currency==='string'&&/^[A-Z]{3}$/.test(b.currency)&&
    (b.currency!=='JOD'||b.scale===3)&&history.every(r=>r.currency===b.currency&&r.scale===b.scale),'CURRENCY')
  check(typeof b.method==='string'&&b.method.length>0&&b.method.length<=80,'METHOD')
  if(kind==='payments'&&value>0) check(BigInt(value)<=balance(history),'BALANCE')
  const id=db.prepare(`INSERT INTO ledger(company,person,store,month,kind,currency,scale,units,reference,at,actor,method,reversal,note)
    VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(...args,kind,b.currency,b.scale,value,b.reference,now,me,b.method,b.reversal??null,b.note??null).lastInsertRowid
  db.prepare('INSERT INTO notices(company,person,at,message) VALUES(?,?,?,?)').run(c,person,now,kind+':'+id)
  return {id,balanceUnits:balance(rows()).toString()}
}
