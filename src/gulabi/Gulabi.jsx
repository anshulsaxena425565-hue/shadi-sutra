import React,{useRef,useState,useEffect} from 'react'
import {ArrowDown,CalendarDays,MapPin,X,ChevronLeft,ChevronRight,Music2,VolumeX} from 'lucide-react'
import {calendar,address} from './calendar.js'
import './gulabi.css'
import first from './moment0.webp'
import second from './moment1.webp'
import third from './moment2.webp'
import last from './moment3.webp'

export const sample={
  bride:'Ishani',groom:'Kabir',welcome:'With the blessings of our families',
  brideFamily:'Nandita & Vikram',groomFamily:'Leela & Sanjay',
  date:'2027-12-12',venue:'The Lake Palace',city:'Udaipur, Rajasthan',
  story:'We met on the last boat across Lake Pichola. Kabir offered the window seat, and Ishani shared her sketchbook. Somewhere between that first crossing and a hundred evening walks, we decided to take the long way home together.',
  hashtag:'#IshaniAndKabir',stay:'We recommend staying near Lake Pichola for easy access to the celebrations.',
  events:[
    {name:'Mehendi',date:'2027-12-11',time:'11:00',venue:'The Garden Terrace',dress:'Marigold yellow & lime'},
    {name:'Sangeet',date:'2027-12-11',time:'19:00',venue:'The Mirror Hall',dress:'Jewel tones'},
    {name:'Pheras',date:'2027-12-12',time:'17:00',venue:'The Lake Palace',dress:'Traditional Indian attire'}
  ],gallery:[first,second,third,last]
}
const pretty=d=>d?new Date(d+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):'Date to follow'
const clock=t=>t?new Date('2000-01-01T'+t).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''
const mapLink=v=>'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(v)

function Toran(){
 return <div className="gm-toran" aria-hidden="true">{Array.from({length:12},(_,i)=>
   <svg key={i} viewBox="0 0 160 100" fill="none">
    <path d="M0 0 Q80 106 160 0" stroke="#e49f44" strokeWidth="2"/>
    <path d="M0 0 Q80 92 160 0" stroke="#ffdd85" strokeDasharray="1 6" strokeLinecap="round" strokeWidth="4"/>
    <path d="M0 0 Q80 70 160 0" stroke="#f59a23" strokeDasharray="1 10" strokeLinecap="round" strokeWidth="9"/>
    {[0,40,80,120,160].map(x=><g key={x} transform={'translate('+x+' '+(x*(160-x)*.0083)+')'}>
      <path d="M0 0v15" stroke="#f4ce76"/><circle cy="6" r="3" fill="#f9d78f"/>
      <path d="M0 11Q9 16 0 28Q-9 16 0 11" fill="#f1bd5c" stroke="#ffecad"/>
      <circle cy="18" r="3" fill="#ad2845"/>
    </g>)}
   </svg>)}</div>
}
function Lotus(){
  return <svg width="82" height="54" viewBox="0 0 100 64" aria-hidden="true">
    {[-70,-46,-23,70,46,23,0].map((a,i)=><path key={a} d="M50 57 Q25 35 50 3 Q75 35 50 57Z" transform={'rotate('+a+' 50 57)'} stroke="#ffe3a9" strokeWidth="1.5" fill={['#9e3151','#d44876','#ed83a0','#9e3151','#d44876','#ed83a0','#ffbfbd'][i]}/>)}
    <ellipse cx="50" cy="57" rx="21" ry="3" fill="#ffd08c"/>
  </svg>
}

function useChimes(){
  const player=useRef(null)
  const [sound,setSound]=useState(false)
  function stop(){
    if(!player.current)return
    clearInterval(player.current.timer)
    player.current.ctx.close()
    player.current=null
  }
  useEffect(()=>stop,[])
  return [sound,()=>{
    if(player.current){stop();setSound(false);return}
    const Context=window.AudioContext||window.webkitAudioContext
    if(!Context)return
    const ctx=new Context()
    ctx.resume()
    let step=0
    function ring(){
      const pitch=[392,440,523.25,659.25,587.33,523.25,440,0,392,523.25,587.33,784,659.25,523.25,440,0][step++%16]
      if(!pitch)return
      for(const mult of [1,2,3]){
        const node=ctx.createOscillator(), gain=ctx.createGain(), now=ctx.currentTime
        node.frequency.value=pitch*mult
        gain.gain.setValueAtTime(0,now)
        gain.gain.linearRampToValueAtTime(.055/(mult*mult),now+.035)
        gain.gain.exponentialRampToValueAtTime(.00001,now+2.7)
        node.connect(gain).connect(ctx.destination)
        node.start();node.stop(now+2.8)
      }
    }
    ring()
    player.current={ctx,timer:setInterval(ring,850)}
    setSound(true)
  }]
}

export default function Gulabi({data=sample,full=false,guest=false}){
  const [phase,setPhase]=useState('dusk')
  const [pull,setPull]=useState(0)
  const [photo,setPhoto]=useState(0)
  const [reply,setReply]=useState(false)
  const [sound,toggle]=useChimes()
  const start=useRef(null), top=useRef(null), album=useRef(null), journey=useRef(null)
  const {bride,groom,venue,city,events=[],gallery=[]}=data
  const names=[bride||'Bride',groom||'Groom']
  const place=address(venue,city)
  const dates=calendar(data.date,names.join(' & ')+' • Wedding',place)
  const phone=(data.rsvpMobile||'').replace(/\D/g,'')
  const number=phone.length===10?'91'+phone:phone
  const note='I would love to join '+names.join(' & ')+' for their wedding on '+pretty(data.date)+'!'
  const enter=()=>{
    setPhase('open')
    requestAnimationFrame(()=>{top.current?.scrollIntoView({block:'start',behavior:'instant'});top.current?.focus({preventScroll:true})})
  }
  const move=dir=>setPhoto(i=>(i+dir+gallery.length)%gallery.length)
  return <article className={'gm'+(full?' gm-full':'')} ref={top} tabIndex={-1}>
    <button className="gm-audio" aria-label={sound?'Mute music':'Play music'} aria-pressed={sound} onClick={toggle}>{sound?<Music2/>:<VolumeX/>}</button>
    {phase!=='open'?<div className={'gm-night '+phase}>
      <div className="gm-sky" aria-hidden="true"/>
      <div className="gm-stars" aria-hidden="true">{Array.from({length:36},(_,i)=><i key={i} style={{left:(i*43%99)+'%',top:(i*67%97)+'%',animationDelay:-i*.43+'s'}}/>)}</div>
      {phase==='dusk'?<>
        <button className="gm-rope" aria-label="Pull the tassel to light the palace" style={{transform:'translateY('+pull+'px)'}}
          onPointerDown={e=>{start.current=e.clientY;e.currentTarget.setPointerCapture(e.pointerId)}}
          onPointerMove={e=>{if(start.current!==null)setPull(Math.min(105,Math.max(0,e.clientY-start.current)))}}
          onPointerCancel={()=>{start.current=null;setPull(0)}}
          onPointerUp={e=>{if(start.current!==null&&e.clientY-start.current>=28)setPhase('lit');start.current=null;setPull(0)}}
          onClick={()=>setPhase('lit')}><span/><b>✦</b></button>
        <button className="gm-light" onClick={()=>setPhase('lit')}><small>॥ शुभ विवाह ॥</small>Light the palace<span>Pull the tassel or tap here</span><ArrowDown size={18}/></button>
      </>:<div className="gm-reveal">
        <small>THE WEDDING OF</small>
        <h1>{names[0]}<i>&</i>{names[1]}</h1>
        <p>{pretty(data.date)}</p><span>{city}</span>
        <button onClick={enter}><Lotus/>Open invitation</button>
      </div>}
      <button className="gm-skip" onClick={enter}>Skip intro</button>
    </div>:<>
      <div className="gm-letter">
        <div className="gm-mantra" lang="hi">॥ श्री गणेशाय नमः ॥</div><small>{data.welcome||'With love from our families'}</small>
        <h1>{names[0]} <i>&</i> {names[1]}</h1>
        {data.brideFamily&&<p>Daughter of {data.brideFamily}</p>}
        {data.groomFamily&&<p>Son of {data.groomFamily}</p>}
        <p>We invite you to celebrate our wedding</p>
        <strong>{pretty(data.date)}</strong><p>{place}</p>
        <button className="gm-btn" onClick={()=>journey.current.scrollIntoView({block:'start'})}>Our celebrations <ArrowDown size={14}/></button>
      </div>
      <div className="gm-journey" ref={journey}>
        <Toran/>
        <div className="gm-blessing" lang="hi">॥ मंगल उत्सव ॥</div>
        <h2>Our celebrations</h2>
        <div className="gm-divider" aria-hidden="true"><Lotus/></div>
        <div className="gm-row">{events.map((e,i)=><section className="gm-event" key={i}><div className="gm-scroll">
          <small>✦ &nbsp; {String(i+1).padStart(2,'0')} &nbsp; ✦</small>
          <h3>{e.name||'Celebration'}</h3><div className="gm-when"><span>{pretty(e.date||data.date)}</span>{e.time&&<time dateTime={e.time}>{clock(e.time)}</time>}</div>
          <strong>{e.venue||venue}</strong>{e.dress&&<p className="gm-attire"><span>Dress code</span>{e.dress}</p>}
          {(e.venue||place)&&<a aria-label={'Directions to '+(e.venue||place)} href={mapLink(address(e.venue||venue,city))} target="_blank" rel="noreferrer"><MapPin size={15}/> Directions</a>}
        </div></section>)}</div>
        {!events.length&&<p>Details to follow</p>}
      </div>
      {data.story&&<div className="gm-story"><small>HOW IT BEGAN</small><h2>Our story</h2><p>{data.story}</p><Lotus/></div>}
      {gallery.length>0&&<div className="gm-album"><small>OUR LITTLE MOMENTS</small><h2>In the frame</h2>
        <div>{gallery.map((src,i)=><button key={i} onClick={()=>{setPhoto(i);album.current.showModal()}}><img loading="lazy" src={src} alt={'Open wedding memory '+(i+1)}/></button>)}</div>
        <dialog ref={album} aria-label="Wedding memories" onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
          <img src={gallery[photo]} alt={'Memory '+(photo+1)}/>
          <div><button aria-label="Previous memory" onClick={()=>move(-1)}><ChevronLeft/></button>{photo+1} / {gallery.length}<button aria-label="Next memory" onClick={()=>move(1)}><ChevronRight/></button><button aria-label="Close gallery" onClick={()=>album.current.close()}><X/></button></div>
        </dialog></div>}
      <div className="gm-guest"><div className="gm-divider" aria-hidden="true"><Lotus/></div><small>FOR OUR GUESTS</small><h2>Before you arrive</h2>
        {place&&<a href={mapLink(place)} target="_blank" rel="noreferrer"><MapPin size={16}/>{place}</a>}
        {data.stay&&<p>{data.stay}</p>}
        {data.hashtag&&<strong>{data.hashtag}</strong>}
        {dates&&<div className="gm-links"><a href={dates.google} target="_blank" rel="noreferrer"><CalendarDays size={16}/>Google Calendar</a><a href={dates.ics} download="wedding.ics">Apple Calendar</a></div>}
      </div>
      <div className="gm-end"><Lotus/><h2>Will you join us?</h2>
        {/^[1-9]\d{9,14}$/.test(number)?<a className="gm-btn" href={'https://wa.me/'+number+'?text='+encodeURIComponent(note)} target="_blank" rel="noreferrer">RSVP on WhatsApp</a>:guest?<p>Let us know below.</p>:<><button className="gm-btn" aria-expanded={reply} onClick={()=>setReply(!reply)}>Preview RSVP</button>{reply&&<p>{note}<br/>Sample message only. Add a WhatsApp number in the editor to enable replies.</p>}</>}
        <p>With love, {names.join(' & ')}</p>
        <button className="gm-replay" onClick={()=>{setPhase('dusk');top.current.scrollIntoView({behavior:'instant'})}}>Replay opening</button>
      </div>
    </>}
  </article>
}
