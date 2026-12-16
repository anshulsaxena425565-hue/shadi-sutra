import React,{useEffect,useRef,useState} from 'react'
import {ArrowDown,Music2,VolumeX,MapPin,ChevronLeft,ChevronRight,X,CalendarDays,Share2,Play} from 'lucide-react'
import {calendar,address} from '../gulabi/calendar'
import portrait from './photo0.webp'
import mehendi from './photo1.webp'
import sangeet from './photo2.webp'
import wedding from './photo3.webp'
import court from './court.webp'
import './ivory.css'

export const sample={
 bride:'Aadhya',groom:'Vihaan',welcome:'Together with our families',brideFamily:'Nandini & Rajiv Mehra',groomFamily:'Meera & Dev Rathore',
 venue:'Jagmandir Island Palace',city:'Udaipur, Rajasthan',date:'2027-12-12',hashtag:'#VihaanFoundAadhya',
 gallery:[portrait,mehendi,sangeet,wedding],
 events:[
 {name:'Mehendi',date:'2027-12-10',time:'15:30',venue:'The Leela Palace',dress:'Lime, saffron and sunshine'},
 {name:'Haldi',date:'2027-12-11',time:'10:30',venue:'The Leela Palace',dress:'Marigold yellow and ivory'},
 {name:'Sangeet',date:'2027-12-11',time:'19:00',venue:'The Oberoi Udaivilas',dress:'Jewel tones and a little sparkle'},
 {name:'Pheras',date:'2027-12-12',time:'17:00',venue:'Jagmandir Island Palace',dress:'Traditional Indian finery'}],
 stay:'Rooms are reserved at The Leela Palace from 10 to 13 December. Please bring a photo ID.',
 arrival:'Our welcome desk at the hotel will share your boat transfer time for the island ceremony.',
 parking:'Please leave your car at the hotel and join the shuttle to the jetty.',
 story:'We met in Jaipur, in the back row of a cousin’s sangeet rehearsal. Vihaan kept turning left. The rest of us were going right.\n\nThree years later, he proposed on Lake Pichola. That’s why we wanted to bring you all back to Udaipur.\n\nAnd yes, we’re doing that dance again.'
}
const pretty=d=>d?new Date(d+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'Date to follow'
const clock=t=>t?new Date('2000-01-01T'+t).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:true}):''
const maps=v=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v)
const miniatures=import.meta.glob('./ritual*.webp',{eager:true,import:'default'})
function artFor(name){
 const index=[/meh[e]?ndi|henna|मेहंदी/i,/sangeet|dance|cocktail|संगीत/i,/phera|vivah|wedding|mandap|varmala|शादी|विवाह/i,/haldi|turmeric|हल्दी/i].findIndex(re=>re.test(name))
 return miniatures['./ritual'+index+'.webp']||court
}
function Toran(){
 return <div className="ic-toran" aria-hidden="true">{Array.from({length:10},(_,n)=>
 <svg key={n} viewBox="0 0 160 112" fill="none">
 <path d="M0 0Q80 109 160 0" stroke="#c68a28" strokeWidth="2"/>
 <path d="M0 0Q80 91 160 0" stroke="#f4b84c" strokeWidth="8" strokeLinecap="round" strokeDasharray="1 10"/>
 <path d="M0 0Q80 68 160 0" stroke="#9e3544" strokeWidth="9" strokeLinecap="round" strokeDasharray="2 10"/>
 {[16,48,80,112,144].map(x=><g key={x} transform={'translate('+x+' '+(x*(160-x)*.0085)+')'}>
 <path d="M0 0v12" stroke="#bc8743"/><circle cy="4" r="3" fill="#dcab61"/>
 {x===80?<g className="ic-bell"><path d="M-11 31Q-7 28-7 20Q-6 12 0 12T7 20Q7 28 11 31Z" fill="#f3c771" stroke="#9c5b21"/><path d="M-10 28H10" stroke="#af6c2a"/><circle cy="33" r="3" fill="#a36425"/></g>:<path d="M0 8Q13 15 0 32Q-12 17 0 8" fill="#4c7556" stroke="#9b8038"/>}
 </g>)}</svg>)}</div>
}
function Diya(){return <svg aria-hidden="true" className="ic-diya" viewBox="0 0 100 82">
 <path className="ic-flame" d="M50 47Q30 39 53 5Q72 39 50 47" fill="#fbb847" stroke="#d07725"/><path d="M50 46Q40 40 51 25Q61 40 50 46" fill="#fff6a9"/>
 <path d="M6 45Q50 57 94 45Q78 74 50 72Q22 74 6 45M39 72H61L70 77H30Z" fill="#d89548" stroke="#a4652b" strokeWidth="2"/>
 <path d="M17 53Q50 79 83 53" stroke="#fff2bd" strokeWidth="4" strokeDasharray="2 4" fill="none"/></svg>}
function Petals(){return <div aria-hidden="true" className="ic-petals">{Array.from({length:26},(_,i)=><i key={i} style={{left:(i*39%100)+'%',animationDelay:(i%9)*.32+'s',animationDuration:(4+i%5*.55)+'s'}}/>)}</div>}
function Flower(){return <div className="ic-flower" aria-hidden="true"><svg viewBox="0 0 100 56">{[-72,-47,-23,72,47,23,0].map(a=><path key={a} transform={'rotate('+a+' 50 48)'} d="M50 48 Q28 30 50 5 Q72 30 50 48" fill="#ebaaa2" stroke="#95612e" strokeWidth="1.5"/>)}</svg></div>}
function Sprig(){
 return <svg className="ic-sprig" viewBox="0 0 200 100" aria-hidden="true" fill="none" stroke="#996634" strokeWidth=".95">
 {[1,-1].map(k=><g key={k} transform={'translate(100 91) scale('+k+' 1)'}>
 <path d="M0 0Q-4-26 0-50M0-3C14-7 16-32 49-40M19-22Q31-24 38-18M1-4Q38-2 72-20"/>
 <path fill="#59745d" d="M4-12Q-2-37 22-49Q15-37 17-32ZM35-7Q46-29 69-30Q54-24 51-13ZM10-5Q21 8 48-3L28-7ZM65-17Q72-34 94-29Q79-17 65-17Z"/>
 <path stroke="#e5cd8c" d="M4-12L18-43M39-9L60-26M67-18L89-28"/>
 {[...(k===1?[[0,-46,0,1]]:[]),[46,-39,52,.65],[37,-19,110,.4]].map(([x,y,r,z])=><g key={x} transform={'translate('+x+' '+y+') rotate('+r+') scale('+z+')'}>
 <path fill="#a3374b" d="M0 0Q-20-4-20-31Q-9-27 0-36Q8-28 20-31Q20-4 0 0Z"/>
 <path fill="#e19079" d="M0-2Q-17-14 0-34Q17-14 0-2Z"/><path fill="#c39847" d="M0 2L-19-10L-7-8L0-18L7-8L19-10Z"/>
 </g>)}</g>)}</svg>
}
function Chhatri({variant=0}){
 return <svg className="ic-palace" viewBox="0 0 240 100" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
 <path d="M8 88H232M30 93H210M85 98H155M36 88V68H204V88"/>
 {[-1,1,0].map(k=><g key={k} transform={'translate('+(120+k*65)+' 88) scale('+(k?0.55+variant%3*.08:1)+')'}>
 <path fill="#fff6e2" d="M-36 0V-41L-43-47H43L36-41V0ZM-33-50C-35-72-9-68 0-82C9-68 35-72 33-50Z"/>
 <path d="M0-88V-80M-18-50Q-19-65 0-79Q19-65 18-50M-36-41H36M-30 0V-41M30 0V-41M-23 0V-16Q-26-22-18-23Q-18-30-10-29L0-36L10-29Q18-30 18-23Q26-22 23-16V0M-41 0H41"/>
 <circle cy="-82" r="2" fill="currentColor"/></g>)}
 </svg>
}
function useMusic(){
 const audio=useRef(),[playing,set]=useState(false)
 function stop(){if(audio.current){clearInterval(audio.current.timer);audio.current.ctx.close();audio.current=null}}
 useEffect(()=>stop,[])
 function toggle(){
   if(audio.current){stop();set(false);return}
   if(!window.AudioContext)return
   const ctx=new AudioContext(),notes=[0,4,7,9,12,9,7,4,2,4,7,9,7,4,2,0];let n=0
   function play(){
    const t=ctx.currentTime
    for(const pitch of [notes[n],...(n%4===0?[-12,-5]:[])]){
     const o=ctx.createOscillator(),g=ctx.createGain()
     o.frequency.value=293.66*2**(pitch/12)
     g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.045,t+.06);g.gain.exponentialRampToValueAtTime(.0001,t+2)
     o.connect(g);g.connect(ctx.destination);o.start();o.stop(t+2)
    }
    n=(n+1)%notes.length
   }
   play();audio.current={ctx,timer:setInterval(play,535)};set(true)
 }
 return [playing,toggle,stop]
}
function Countdown({date}){
 const [now,set]=useState(Date.now)
 useEffect(()=>{const t=setInterval(()=>set(Date.now()),1000);return()=>clearInterval(t)},[])
 const seconds=Math.floor((Date.parse(date+'T00:00:00+05:30')-now)/1000)
 return seconds>0?<div className="ic-count">{[86400,3600,60,1].map((n,i)=><div key={n}><b>{String(Math.floor(seconds/n)%(i===0?Infinity:i===1?24:60)).padStart(2,'0')}</b>{['Days','Hours','Minutes','Seconds'][i]}</div>)}</div>:null
}
function Occasion({event:e,d,i}){
 const day=e.date||d.date,place=address(e.venue||d.venue,d.city),cal=calendar(day,e.name||'Wedding',place)
 if(cal&&e.time&&/^\d\d:\d\d$/.test(e.time)){
   const start=new Date(day+'T'+e.time+':00+05:30')
   const stamp=t=>new Date(t).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
   const url=new URL(cal.google)
   url.searchParams.set('dates',stamp(start)+'/'+stamp(+start+7200000));cal.google=url.href
 }
 return <div className="ic-event" style={{'--idx':i%3}}>
   <div className="ic-art"><img loading="lazy" alt="" src={artFor(e.name)}/></div>
   <div className="ic-eventCopy">
   <small>✦　{String(i+1).padStart(2,'0')}　✦</small><h3>{e.name}</h3>
   <b>{pretty(day)}　{clock(e.time)}</b><Flower/>
   <p>{place}</p>{e.dress&&<p><i>Dress code · {e.dress}</i></p>}
   <div className="ic-actions">{cal&&<a href={cal.google} target="_blank" rel="noreferrer"><CalendarDays size={15}/>Add to calendar</a>}{place&&<a href={maps(place)} target="_blank" rel="noreferrer"><MapPin size={15}/>Directions</a>}</div>
   </div>
 </div>
}
function Quiz({events}){
 const [step,next]=useState(-1),[score,set]=useState(0),[choice,choose]=useState('')
 const names=[...new Set(events.map(e=>e.name).filter(Boolean))].sort()
 const qs=events.filter(e=>e.name&&(e.dress||e.time||e.venue)).slice(0,3)
 if(names.length<2||!qs.length)return null
 const q=qs[step]
 return <details className="ic-quiz"><summary>Play the wedding quiz</summary>
 {step<0?<button onClick={()=>next(0)}>Start quiz</button>:q?<><p>{q.dress?'Which event calls for '+q.dress+'?':'Which celebration is at '+[q.venue,clock(q.time)].filter(Boolean).join(' · ')+'?'}</p>
 <div className="ic-actions">{names.map(n=><button key={n} disabled={!!choice} onClick={()=>{choose(n);if(q.name===n)set(score+1)}}>{n}</button>)}</div>
 {choice&&<><p role="status">{choice===q.name?'Correct!':'It’s '+q.name+'.'}</p><button onClick={()=>{choose('');next(step+1)}}>Continue →</button></>}</>:<><p>You got {score} of {qs.length} right.</p><button onClick={()=>{set(0);next(0)}}>Play again</button></>}</details>
}
export default function Ivory({data:d=sample,guest=false}){
 const [phase,show]=useState(0),[music,toggle]=useMusic(),[photo,view]=useState(0),[mode,setMode]=useState(''),[wish,write]=useState(''),[notice,tell]=useState('')
 const swipe=useRef(),direction=useRef(1),root=useRef(),family=useRef(),dialog=useRef()
 const names=[d.bride||'Bride',d.groom||'Groom'],pair=names.join(' & '),gallery=d.gallery||[],events=d.events||[]
 const city=d.city||'',place=address(d.venue,city),dates=calendar(d.date,pair,place)
 const venues=[...new Set([d.venue,...events.map(e=>e.venue)].filter(Boolean))]
 const mobile=(d.rsvpMobile||'').replace(/\D/g,''),wa=mobile.length>=10?'https://wa.me/'+(mobile.length===10?'91':'')+mobile+'?text=':''
 const film=/^https:\/\/[^\s]+$/i.test(d.film||'')?d.film:''
 const demo=d===sample
 useEffect(()=>{
   if(phase!==2||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
     if(entry.isIntersecting){entry.target.classList.add('ic-arrived');observer.unobserve(entry.target)}
   }),{rootMargin:'0px 0px 20px 0px'})
   root.current.querySelectorAll('.ic-couple>div,.ic-eventCopy,.ic-story>*,section>h2,.ic-art').forEach(el=>observer.observe(el))
   return ()=>observer.disconnect()
 },[phase])
 useEffect(()=>{if(phase===1){const id=setTimeout(()=>show(2),matchMedia('(prefers-reduced-motion: reduce)').matches?0:3250);return()=>clearTimeout(id)}},[phase])
 useEffect(()=>{if(mode==='reel'){const id=setInterval(()=>view(p=>(p+1)%gallery.length),3000);return()=>clearInterval(id)}},[mode,gallery.length])
 function open(m){tell('');setMode(m);dialog.current.showModal()}
 async function share(){
   const text=guest||demo?'Visit '+pair+'’s wedding invitation':pair+' · '+pretty(d.date)+' · '+place
   const url=guest?location.href:demo?location.origin+'/templates/ivory-courtyard':''
   try{if(navigator.share)await navigator.share({text,...(url?{url}:{})});else{await navigator.clipboard.writeText(url||text);tell('Copied to clipboard')}}catch(e){if(e.name!=='AbortError')tell(url||text)}
 }
 const shift=n=>{direction.current=n;view((photo+n+gallery.length)%gallery.length)}
 return <article className="ivory" ref={root}>
   <div className={'ic-opening ic-stage'+phase}>
     <div className="ic-yard"/>
     {phase<2&&<><div aria-hidden="true" className="ic-doors"><div className="ic-threshold"><i/><i/></div></div>
     {phase===0?<button className="ic-open" aria-label="Click to open" onClick={()=>{show(1);if(!music)toggle()}}><span lang="hi">॥ शुभ विवाह ॥</span>Click to open</button>:<button className="ic-skip" onClick={()=>show(2)}>Skip opening</button>}</>}
     {phase>0&&<Petals/>}
     {phase===2&&<><div className="ic-card"><div><div className="ic-seal" aria-hidden="true">{names[0][0]}<i>✧</i>{names[1][0]}</div><small>{d.welcome||'With our families'}</small><h1>{names[0]} <i>&amp;</i><br/>{names[1]}</h1><p>{city}</p><b className="ic-inscription">{pretty(d.date)}</b></div><img src={gallery[0]||court} alt={gallery.length?pair:'The wedding courtyard'}/></div>
     <button className="ic-down" aria-label="Scroll to the family invitation" onClick={()=>family.current.scrollIntoView({block:'start'})}><ArrowDown/></button></>}
   </div>
   {phase>0&&<button className="ic-audio" onClick={toggle} aria-label={music?'Pause music':'Play music'}>{music?<Music2 size={18}/>:<VolumeX size={18}/>}</button>}
   {phase===2&&<>
   <section ref={family} className="ic-family"><Toran/><div lang="hi">॥ श्री गणेशाय नमः ॥</div>
    <div className="ic-couple">{names.map((name,i)=><React.Fragment key={i}>{i===1&&<em>with</em>}<div className="ic-scroll"><Flower/><h3>{name}</h3>{(i?d.groomFamily:d.brideFamily)&&<p><span>{i?'Son':'Daughter'} of</span>{i?d.groomFamily:d.brideFamily}</p>}</div></React.Fragment>)}</div>
    <Flower/><h2>Together with our parents,<br/>we invite you to our wedding.</h2>
    <button className="ic-write" onClick={()=>open('wish')}>Write a blessing</button>
   </section>
   <section className="ic-date"><Diya/><small>॥ शुभ विवाह ॥</small><h2>Save the date</h2><p>{pretty(d.date)}</p><Countdown date={d.date}/>{dates&&<a download="wedding.ics" href={dates.ics}><CalendarDays size={16}/>Save to calendar</a>}</section>
   {events.length>0&&<section className="ic-schedule"><Toran/><div className="ic-mantra" lang="hi">मंगल उत्सव</div><Flower/><h2>Event schedule</h2>{events.map((e,i)=><Occasion key={i} event={e} d={d} i={i}/>)}</section>}

   {venues.length>0&&<section className="ic-places"><Flower/><h2>Celebration venues</h2><div className="ic-palaces">{venues.map((v,i)=><div key={v}><Chhatri variant={i}/><h3>{v}</h3><p>{city}</p><a target="_blank" rel="noreferrer" href={maps(address(v,city))}><MapPin size={15}/>Directions</a></div>)}</div></section>}
   {d.story&&<section className="ic-story"><img loading="lazy" src={gallery[1]||gallery[0]||court} alt=""/><div><small>A LETTER FROM US</small><h2>Our story</h2><p>{d.story}</p><em>{pair}</em></div></section>}
   {gallery.length>0&&<section className="ic-album"><Flower/><h2>Memories</h2>
   <div className="ic-fan" onTouchStart={e=>{swipe.current=e.touches[0]}} onTouchEnd={e=>{
    if(!swipe.current||gallery.length<2)return
    const t=e.changedTouches[0],dx=t.clientX-swipe.current.clientX
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(t.clientY-swipe.current.clientY))shift(dx<0?1:-1)
    swipe.current=null
   }}>
   {gallery.length>1&&[-1,1].map(n=><button className="ic-side" key={n} aria-label={n<0?'View left photograph':'View right photograph'} onClick={()=>shift(n)}><img src={gallery[(photo+n+gallery.length)%gallery.length]} alt="" loading="lazy"/></button>)}
   <button key={photo} style={{'--turn':direction.current*10+'deg'}} className="ic-picture" onClick={()=>open('photo')} aria-label="Enlarge photograph"><img src={gallery[photo]} alt={'Memory '+(photo+1)}/></button></div>
   {gallery.length>1&&<div className="ic-actions"><button aria-label="Previous photo" onClick={()=>shift(-1)}><ChevronLeft/></button><span aria-live="polite">{photo+1} / {gallery.length}</span><button aria-label="Next photo" onClick={()=>shift(1)}><ChevronRight/></button></div>}
   {gallery.length>1&&<button className="ic-write" onClick={()=>{view(0);open('reel')}}><Play size={14}/>Play slideshow</button>}</section>}
   {film&&<section><a href={film} target="_blank" rel="noreferrer"><Play size={15}/>Watch wedding film</a></section>}
   <Quiz events={events}/>
   <section className="ic-guest"><div><Sprig/><h2>For our guests</h2></div><div>{[['Getting there',d.arrival||place],['Parking',d.parking],['Where to stay',d.stay],['Who to contact',d.rsvpMobile]].map(([k,v])=>v&&<details key={k}><summary>{k}</summary><p>{v}</p></details>)}</div></section>
   <section className="ic-rsvp"><div><small>{pretty(d.date)}</small><h2>Will you join us?</h2></div><button onClick={()=>guest?root.current.closest('.public-invite-page')?.querySelector('form')?.scrollIntoView({block:'center'}):open('reply')}>RSVP</button></section>
   <footer className="ic-sign"><Sprig/><p>With love,</p><h2>{pair}</h2><small>{pretty(d.date)}</small><p>{d.hashtag}</p><div className="ic-actions"><button onClick={share}><Share2 size={15}/>{guest||demo?'Share invitation':'Share details'}</button><button onClick={()=>{show(0);root.current.scrollIntoView()}}>Replay opening</button></div><p role="status">{notice}</p></footer>
   </>}
   <dialog ref={dialog} onClose={()=>{setMode('');tell('')}} aria-label="Wedding invitation">
   <button className="ic-close" aria-label="Close" onClick={()=>dialog.current.close()}><X/></button>
   {mode==='wish'?<><h3>Send your blessings</h3><textarea aria-label="Your blessing" placeholder="A few words for the couple…" maxLength={600} value={wish} onChange={e=>write(e.target.value)}/>
   {wa&&wish.trim()?<a href={wa+encodeURIComponent(wish)} target="_blank" rel="noreferrer">Send on WhatsApp</a>:<button disabled={!wish.trim()} onClick={async()=>{try{await navigator.clipboard.writeText(wish);tell('Copied. Share it with the couple.')}catch{tell('Select your message to copy it.')}}}>Copy blessing</button>}</>:mode==='reply'?<><h3>RSVP</h3><p>{wa?'Send your response on WhatsApp.':'Preview only · Replies are not sent.'}</p><div className="ic-actions">{['Joyfully attending','Unable to attend'].map(v=>wa?<a key={v} href={wa+encodeURIComponent(pair+' · '+v)} target="_blank" rel="noreferrer">{v}</a>:<button key={v} onClick={()=>tell('Preview · '+v)}>{v}</button>)}</div></>:mode&&<><img key={photo} src={gallery[photo]} alt={'Memory '+(photo+1)}/><div className="ic-actions"><button onClick={()=>shift(-1)}>Previous</button><button onClick={()=>setMode(mode==='photo'?'reel':'photo')}>{mode==='photo'?'Play':'Pause'}</button><button onClick={()=>shift(1)}>Next</button></div></>}
   <p role="status">{notice}</p></dialog>
 </article>
}
