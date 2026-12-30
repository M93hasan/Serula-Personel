export class Problem extends Error {}
export function check(ok: unknown, code: string): asserts ok {
  if (!ok) throw new Problem(code)
}
export const zone = 'Asia/Amman'
const calendar = new Intl.DateTimeFormat('sv-SE', {
  timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit'
})
export const day = (ms: number) => calendar.format(ms)
export function sunday(ms: number) {
  const d = new Date(day(ms))
  d.setUTCDate(d.getUTCDate() - d.getUTCDay())
  return d.toISOString().slice(0,10)
}
export type Site = {lat:number, lon:number, radius:number, verified:number,age?:number,accuracy?:number}
export type Fix = {lat:number, lon:number, accuracy:number, sampled:number}
export function distance(a: Site, b: Fix) {
  const rad = Math.PI/180
  const h = Math.sin((b.lat-a.lat)*rad/2)**2 +
    Math.cos(a.lat*rad)*Math.cos(b.lat*rad)*Math.sin((b.lon-a.lon)*rad/2)**2
  return 12742000*Math.asin(Math.sqrt(Math.min(1,h)))
}
export function verify(site: Site, fix: Fix, now: number) {
  check(site.verified === 1, 'PIN_REQUIRED')
  check(fix && Number.isFinite(fix.lat) && Math.abs(fix.lat)<=90 &&
    Number.isFinite(fix.lon) && Math.abs(fix.lon)<=180, 'INVALID_FIX')
  check(Number.isSafeInteger(fix.sampled) && fix.sampled<=now && now-fix.sampled<=(site.age??60000),'STALE_FIX')
  check(Number.isFinite(fix.accuracy) && fix.accuracy>0 &&
    fix.accuracy<=Math.min(site.accuracy??30,site.radius),'LOW_ACCURACY')
  check(distance(site,fix)<=site.radius,'OUTSIDE')
}
export const next = {
  end:['start'], start:['pause','end'], pause:['resume'], resume:['pause','end']
}
export type Span = {starts:number, ends:number}
export function noOverlap(spans: Span[]) {
  const sorted = [...spans].sort((a,b)=>a.starts-b.starts)
  sorted.forEach((s,i)=>{
    check(Number.isSafeInteger(s.starts) && Number.isSafeInteger(s.ends) &&
      s.starts<s.ends && (!i || sorted[i-1].ends<=s.starts),'OVERLAP')
  })
}
// Split elapsed time by civil date without assuming a fixed UTC offset.
export function split(s: Span) {
  noOverlap([s])
  const parts: Record<string,number> = {}
  let t = s.starts
  while (t<s.ends) {
    const date = day(t)
    let lo=t, hi=Math.min(s.ends,t+86400000)
    while (hi-lo>1) {
      const mid=Math.floor((hi+lo)/2)
      if (day(mid)===date) lo=mid
      else hi=mid
    }
    parts[date]=(parts[date]??0)+hi-t
    t=hi
  }
  return parts
}
type Interval = Span & {kind:'work'|'paidBreak'|'unpaidBreak'|'paidLeave'|'unpaidLeave'}
export function totals(plan:Span[], actual:Interval[], holidays:Span[]=[]) {
  noOverlap(plan)
  noOverlap(actual)
  noOverlap(holidays)
  const result = {planned:0,work:0,paidBreak:0,unpaidBreak:0,paidLeave:0,unpaidLeave:0,holidayWork:0}
  for(const s of plan) result.planned+=s.ends-s.starts
  for(const s of actual) {
    result[s.kind]+=s.ends-s.starts
    if(s.kind==='work') for(const h of holidays)
      result.holidayWork+=Math.max(0,Math.min(s.ends,h.ends)-Math.max(s.starts,h.starts))
  }
  return result
}

