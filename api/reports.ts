import { check } from './rules.ts'
import type { Span } from './rules.ts'
import { overlap } from './roster.ts'
import type { DatabaseSync } from 'node:sqlite'

function union(spans:Span[]) {
  const merged:Span[]=[]
  for(const s of spans.sort((a,b)=>a.starts-b.starts)) {
    const last=merged.at(-1)
    if(last&&s.starts<=last.ends) last.ends=Math.max(last.ends,s.ends)
    else merged.push({...s})
  }
  return merged
}
export function report(db:DatabaseSync,c:string,person:string,store:string,range:Span,now:number) {
  const {starts,ends}=range
  check(Number.isSafeInteger(starts)&&Number.isSafeInteger(ends)&&starts>=0&&ends>starts&&ends<=4102444800000,'RANGE')
  const args=[c,person,store,ends,starts]
  const inRange='company=? AND person=? AND store=? AND starts<? AND ends>?'
  const plan=db.prepare("SELECT starts,ends FROM shifts WHERE "+inRange+" AND state='published'").all(...args) as Span[]
  const timeOff=db.prepare("SELECT starts,ends,kind FROM requests WHERE "+inRange+" AND status='approved'").all(...args) as (Span&{kind:string})[]
  const holidays=union(db.prepare(`SELECT starts,ends FROM holidays WHERE company=? AND (store=? OR store IS NULL)
    AND kind IN ('public','religious','half') AND starts<? AND ends>?`).all(c,store,ends,starts) as Span[])
  const events=db.prepare('SELECT action,at FROM events WHERE company=? AND person=? AND store=? ORDER BY at').all(c,person,store)
  const work:Span[]=[],breaks:Span[]=[],visits:Span[]=[]
  let entered:number|undefined
  for(const [i,e] of events.entries()) {
    if(e.action==='start') entered=Number(e.at)
    if(e.action==='end'&&entered!==undefined) {
      visits.push({starts:entered,ends:Number(e.at)})
      entered=undefined
    }
    if(i===0||events[i-1].action==='end') continue
    const s={starts:Math.max(starts,Number(events[i-1].at)),ends:Math.min(ends,Number(e.at))}
    if(s.starts<s.ends) (events[i-1].action==='pause'?breaks:work).push(s)
  }
  const sum=(rows:Span[])=>rows.reduce((n,x)=>n+overlap(range,x),0)
  const covered=(rows:Span[])=>work.reduce((n,x)=>n+rows.reduce((m,y)=>m+overlap(x,y),0),0)
  const leave:Record<string,number>=Object.create(null)
  for(const s of timeOff) leave[s.kind]=(leave[s.kind]??0)+overlap(range,s)
  let late=0,early=0,absent=0
  for(const s of plan) {
    const matches=visits.filter(x=>overlap(x,s))
    if(!matches.length) {
      if(s.ends<=now&&(entered===undefined||entered>=s.ends)) absent+=overlap(range,s)
      continue
    }
    late+=overlap(range,{starts:s.starts,ends:matches[0].starts})
    if(s.ends<=now) early+=overlap(range,{starts:matches.at(-1)!.ends,ends:s.ends})
  }
  return {planned:sum(plan),net:sum(work),breaks:sum(breaks),gross:sum(work)+sum(breaks),
    holidayWork:covered(holidays),outsidePlan:sum(work)-covered(plan),leave,late,early,absent,
    incomplete:entered!==undefined&&entered<ends}
}
export function csv(rows:Record<string,unknown>[]) {
  const cols=['person','planned','net','breaks','gross','holidayWork','outsidePlan','late','early','absent','incomplete']
  const quote=(x:unknown)=>'"'+String(x).replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"'
  return [cols.join(','),...rows.map(row=>cols.map(k=>quote(row[k])).join(','))].join('\r\n')
}
