import { check, day, sunday } from './rules.ts'
import type { Span } from './rules.ts'

export const minute=60000, dateMs=86400000
export function midnight(date:string) {
  const utc=Date.parse(date+'T00:00Z')
  check(/^\d{4}-\d\d-\d\d$/.test(date) && Number.isFinite(utc) &&
    new Date(utc).toISOString().slice(0,10)===date,'DATE')
  let lo=utc-dateMs,hi=utc+dateMs
  while(hi-lo>1) {
    const mid=Math.floor((lo+hi)/2)
    if(day(mid)<date) lo=mid
    else hi=mid
  }
  return hi
}
export const overlap=(a:Span,b:Span)=>Math.max(0,Math.min(a.ends,b.ends)-Math.max(a.starts,b.starts))
export type Slot=Span & {person:string,store:string}
type Candidate={id:string,weekly:number|null,daily:number|null}
type Policy={rest:number, shifts:Slot[], absences:Slot[], closures:Span[],
  assigned:(person:string,s:Span)=>boolean}
export function conflict(p:Candidate,s:Span,r:Policy) {
  if(!r.assigned(p.id,s)) return 'ASSIGNMENT'
  if(r.absences.some(x=>x.person===p.id && overlap(x,s))) return 'LEAVE'
  if(r.closures.some(x=>overlap(x,s))) return 'CLOSED'
  const existing=r.shifts.filter(x=>x.person===p.id)
  if(existing.some(x=>overlap(x,s))) return 'OVERLAP'
  if(existing.some(x=>overlap(x,{starts:s.starts-r.rest*minute,ends:s.ends+r.rest*minute}))) return 'REST'
  for(const [max,anchor,length] of [[p.daily,day,1],[p.weekly,sunday,7]] as const) {
    if(max==null) continue
    for(let t=s.starts;t<s.ends;) {
      const starts=midnight(anchor(t))
      const ends=midnight(day(starts+length*dateMs+6*3600000))
      const total=existing.reduce((n,x)=>n+overlap(x,{starts,ends}),overlap(s,{starts,ends}))
      if(total>max*minute) return length===1?'DAILY_LIMIT':'WEEKLY_LIMIT'
      t=ends
    }
  }
}
export function propose(store:string,people:Candidate[],windows:Span[],minimum:number,block:number,policy:Policy) {
  const shifts=[...policy.shifts], proposed:Slot[]=[], gaps=[]
  const time=(id:string)=>shifts.reduce((n,x)=>n+(x.person===id?overlap(x,
    {starts:windows[0].starts,ends:windows.at(-1)!.ends}):0),0)
  for(const window of windows) {
    for(let starts=window.starts;starts<window.ends;starts+=block*minute) {
      const slot={store,starts,ends:Math.min(window.ends,starts+block*minute)}
      const covered=shifts.filter(x=>x.store===store && x.starts<=starts && x.ends>=slot.ends)
      for(let i=covered.length;i<minimum;i++) {
        const reasons=new Set<string>()
        const person=people.slice().sort((a,b)=>time(a.id)-time(b.id)||a.id.localeCompare(b.id)).find(p=>{
          const why=conflict(p,slot,{...policy,shifts})
          if(why) reasons.add(why)
          return !why
        })
        if(!person) {
          gaps.push({...slot,missing:minimum-i,reasons:[...reasons]})
          break
        }
        const row={...slot,person:person.id}
        proposed.push(row)
        shifts.push(row)
      }
    }
  }
  return {proposed,gaps,feasible:!gaps.length,
    minutes:people.map(p=>({person:p.id,minutes:time(p.id)/minute}))}
}
