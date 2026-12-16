// Runs inside the invitation document before the original rendering code.
const personal = window.frameElement?.dataset.invitation
let displayDate='6 December 2026', calendarDays='20261205/20261207', customCity=', Bareilly'
if (personal) {
 const d=JSON.parse(personal)
 const fmt=(v,weekday=false)=>v?new Date(v+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric',...(weekday?{weekday:'long'}:{})}):'Date to follow'
 const clock=v=>v?new Date('2000-01-01T'+v).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'Time to follow'
 const city=(d.city||'').split(',').map(s=>s.trim()).filter(Boolean)
 const remainder=name=>city.filter(c=>!(name||'').split(',').some(s=>s.trim().toLowerCase()===c.toLowerCase())).join(', ')
 const place=name=>({name:name||d.venue||'Venue to follow',address:remainder(name||d.venue),maps:'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([name||d.venue,remainder(name||d.venue)].filter(Boolean).join(', '))})
 const events=d.events?.length?d.events:[{name:'Wedding',date:d.date,venue:d.venue,time:'19:00'}]
 const ceremony=events.find(e=>/wedding|vivah|phera/i.test(e.name))||events.at(-1)
 const date=d.date||ceremony.date
 const time=ceremony.time||'19:00'
 const names=[d.groom||'Groom',d.bride||'Bride']
 customCity=remainder(d.venue)?', '+remainder(d.venue):''
 displayDate=fmt(date)
 if(date){
  const tomorrow=new Date(date+'T00:00:00Z')
  tomorrow.setUTCDate(tomorrow.getUTCDate()+1)
  calendarDays=(date+'/'+tomorrow.toISOString().slice(0,10)).replaceAll('-','')
 } else document.querySelector('#calBtn').hidden=true
 const dateParts=(date||'----/--/--').split(/[-/]/).reverse()
 document.querySelectorAll('.cv-date span').forEach((el,i)=>el.textContent=dateParts[i]||'—')
 document.querySelector('.cv-place').textContent=[d.venue,remainder(d.venue)].filter(Boolean).join(' · ')
 document.querySelector('footer').textContent='Crafted with love · '+names.join(' & ')
 document.title=names.join(' & ')
 document.querySelector('.st-couple').alt=names.join(' & ')
 const family=key=>(d[key]||'').split(',').map(n=>n.trim()).filter(Boolean).map(name=>({name,rel:'Family'}))
 const groom=family('groomFamily'),bride=family('brideFamily')
 const stories=(d.story||'Our story begins here.').split(/\n\s*\n/).slice(0,3)
 const pics=(d.gallery||[]).filter(url=>/^https:\/\/[^"<>\s]+$/i.test(url))
 Object.assign(CONFIG,{
  groom:names[0],bride:names[1],hashtag:d.hashtag||'#Wedding',venue:place(d.venue),
  muhurat:date?date+'T'+time+':00+05:30':new Date(0).toISOString(),muhuratLabel:clock(time),
  groomParents:groom.map(p=>p.name).join(' & ')||'our loving family',
  brideParents:bride.map(p=>p.name).join(' & ')||'our loving family',
  families:{groom,bride},contacts:[],rsvpPhone:'',
  story:stories.map((text,i)=>({title:['Our Story','Our Journey','Together'][i],when:'',text,photo:CONFIG.story[i].photo})),
  events:events.map(e=>{
   const sample=CONFIG.events.find(x=>x.name.toLowerCase()===e.name.toLowerCase())||CONFIG.events[2]
   return {...sample,name:e.name,hi:/wedding|vivah/i.test(e.name)?'विवाह':sample.name===e.name?sample.hi:'',note:'',dress:e.dress||'',date:fmt(e.date,true),time:clock(e.time),venue:place(e.venue)}
  }),
  photos:pics.map((src,i)=>({src,caption:'Moment '+(i+1)}))
 })
 const hide=(id)=>{const el=document.getElementById(id);if(el)el.style.display='none'}
 hide('contacts')
 document.querySelector('#contacts')?.parentElement?.style.setProperty('display','none')
 if(!pics.length) document.querySelector('#gallery')?.closest('section')?.style.setProperty('display','none')
 if(!groom.length&&!bride.length) document.querySelector('#groomPlates')?.closest('section')?.style.setProperty('display','none')
 for(const el of document.querySelectorAll('p,span,div')) if(!el.children.length && el.textContent.trim().toLowerCase()==='together with our families') el.textContent=d.welcome||el.textContent
}
