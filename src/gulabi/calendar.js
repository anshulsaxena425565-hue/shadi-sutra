const isoDay=d=>d.toISOString().slice(0,10).replaceAll('-','')
const escapeText=s=>s.replaceAll('\\','\\\\').replace(/\r?\n/g,'\\n').replace(/[,;]/g,c=>'\\'+c)
export function calendar(date,title,location){
  if(!date)return null
  const next=new Date(date+'T00:00:00Z')
  if(!Number.isFinite(+next))return null
  const start=isoDay(next)
  next.setUTCDate(next.getUTCDate()+1)
  const end=isoDay(next)
  const google='https://calendar.google.com/calendar/render?'+new URLSearchParams({action:'TEMPLATE',text:title,dates:start+'/'+end,location})
  const uid=Array.from(title+location).reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,0)
  const body=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ShaadiSutra//Wedding//EN','BEGIN:VEVENT',
    'UID:'+start+'-'+uid+'@shaadisutra','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z',
    'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end,'SUMMARY:'+escapeText(title),
    'LOCATION:'+escapeText(location),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
  return {google,ics:'data:text/calendar;charset=utf-8,'+encodeURIComponent(body)}
}

export function address(venue,city){
  const parts=[venue,city].filter(Boolean).flatMap(s=>s.split(',')).map(s=>s.trim()).filter(Boolean)
  const seen=new Set()
  return parts.filter(part=>{
    const key=part.toLowerCase()
    if(seen.has(key))return false
    seen.add(key)
    return true
  }).join(', ')
}
