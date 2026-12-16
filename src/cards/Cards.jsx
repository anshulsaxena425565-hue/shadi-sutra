import {liveConfig} from '../lib/appwrite'
import {suiteDefaults,suiteFields,pages,frames,isEvent,weddingPage} from './suite'
import React,{useState,useRef,useEffect} from 'react'
import {image,fonts,paint,download} from './render'
import sample from '../gulabi/moment3.webp'
import './cards.css'

import {cardDesigns} from './designs'
import {settings,catalogue,base,weddingDetails} from '../lib/studio'
const designs=catalogue(cardDesigns,{...base,...liveConfig}).filter(d=>!d.hidden)
const titles={'Full PDF':'The wedding of',Wedding:'The wedding of',Photo:'The wedding of',Mehndi:'Mehndi celebration',Haldi:'Haldi ceremony'}
const defaults={...suiteDefaults,host:'Together with their families',first:'Aarav',second:'Ananya',date:'2027-02-19',time:'17:30',venue:'The Leela Palace',address:'Lake Pichola, Udaipur',note:'Join us with your blessings',zoom:1,x:.5,y:.5}
const fields=[['host','Opening line',46],['title','Occasion',34],['first','First name',26],['second','Second name (optional)',26],['date','Date'],['time','Time'],['venue','Venue',42],['address','Address',55],['note','Closing line',45]]
function Preview({design,data,photo,side=0,large=false,onReady}){
 const ref=useRef(null)
 const [error,setError]=useState(false)
 useEffect(()=>{
   let active=true
   Promise.all([image(design.suite?design.frames[frames[side]]:design.src),fonts,design.photo?(photo||image(sample)):null]).then(([art,,portrait])=>{
     if(!active)return
     paint(ref.current,{...design,art},data,portrait,side)
     onReady?.({art,portrait})
   }).catch(()=>active&&setError(true))
   return ()=>{active=false}
 },[design,data,photo,side])
 return error?<p>Artwork unavailable. Please refresh.</p>:<canvas aria-label={design.name+' invitation'} width={large?1000:500} height={large?1500:750} ref={ref}/>
}
export function StationeryShowcase(){
 const featured=[...designs].sort((a,b)=>Number(b.suite)-Number(a.suite)).slice(0,3)
 return <section className="ssShowcase"><div><small>THE STATIONERY COLLECTION</small>
 <h2>From the first ritual<br/><em>to the last dance.</em></h2>
 <p>Make a single card or bring every ceremony together in one wedding PDF. Personalise each page and download it to share.</p>
 <a href="/cards">Explore PDF &amp; image cards　→</a></div>
 <div className="ssFan">{featured.map(d=><a href={'/cards?design='+d.id} key={d.id} aria-label={'Personalise '+d.name}><Preview design={d} data={{...defaults,title:titles[d.type]}}/></a>)}</div></section>
}
export default function Cards({wedding}){
 const selected=designs.find(d=>d.id===new URLSearchParams(location.search).get('design'))

 const [filter,select]=useState('All'),[design,choose]=useState(null),[side,flip]=useState(0)
 const [data,set]=useState(()=>{try{
 const saved=JSON.parse(localStorage.getItem('ss-card-v1'))
 return saved?.events?.length===defaults.events.length?{...defaults,...saved}:defaults
 }catch{return defaults}}),[photo,upload]=useState(null),[ready,loaded]=useState(null)
 const [busy,wait]=useState(false),[error,warn]=useState('')
 const [storageError,report]=useState(false)
 useEffect(()=>{if(design)try{localStorage.setItem('ss-card-v1',JSON.stringify({...data,x:.5,y:.5,zoom:1}));report(false)}catch{report(true)}},[data,design])
 const change=patch=>set(old=>({...old,...patch}))
 function open(d){
   choose(d);flip(0);loaded(null);warn('')
   if(d&&(!data.title||Object.values(titles).includes(data.title)))change({title:titles[d.type]})
   window.scrollTo(0,0)
 }
 useEffect(()=>{
   if(selected)open(selected)
   const restore=()=>open(designs.find(d=>d.id===new URLSearchParams(location.search).get('design'))||null)
   window.addEventListener('popstate',restore)
   return ()=>window.removeEventListener('popstate',restore)
 },[])
 function navigate(d){
   history.pushState({tab:'cards'},'',d?'/cards?design='+d.id:'/cards')
   open(d)
 }
 async function pick(e){
   const file=e.target.files[0]
   if(!file)return
   e.target.value=''
   const url=URL.createObjectURL(file)
   try{
     const img=new Image();img.src=url;await img.decode()
     upload(img);flip(0);change({zoom:1,x:.5,y:.5});warn('')
   }catch{warn('Please choose a valid JPG, PNG or WebP photo.')}
   finally{URL.revokeObjectURL(url)}
 }
 async function save(pdf){
   wait(true);warn('')
   try{await download({...design,art:ready.art},data,photo||ready.portrait,side,pdf)}
   catch{warn('Download failed. Please try again.')}
   finally{wait(false)}
 }
 const event=isEvent(side)
 const current=event?data.events[side-2]:data
 const count=pages.length-data.omitted.length
 function edit(key,value){
   if(!design.suite||!event)return change({[key]:value})
   change({events:data.events.map((e,i)=>i===side-2?{...e,[key]:value}:e)})
 }
 const notice=<p className="paperNote">Preview mode · Sample prices shown. Downloads are free while checkout is offline.</p>
 if(!design)return <div className="stationeryStudio">
   <header><small>✦　 SHAADISUTRA STATIONERY　 ✦</small><h1>PDF &amp; Image Cards</h1>
   <p>Choose a design, add your details and download your invitation.</p>{notice}</header>
   <div className="paperBar">{['All','Full PDF','Wedding','Photo','Mehndi','Haldi'].map(t=><button key={t} aria-pressed={filter===t} onClick={()=>select(t)}>{t==='Mehndi'?'Mehendi':t}</button>)}</div>
   {!designs.some(d=>filter==='All'||filter===d.type||(['Wedding','Mehndi','Haldi'].includes(filter)&&d.suite))&&<p style={{textAlign:'center'}}>No cards in this category. Choose All to see available designs.</p>}
   <div className="paperGrid">{designs.filter(d=>filter==='All'||filter===d.type||(['Wedding','Mehndi','Haldi'].includes(filter)&&d.suite)).map(d=><button key={d.id} onClick={()=>navigate(d)}>
     <Preview design={d} data={{...defaults,title:titles[d.type]}}/>
     <strong>{d.name} <b>{d.price?'₹'+d.price:'Free'}</b></strong>
     <span>{d.suite?'Full PDF · '+pages.length+' pages':d.photo?'Photo · 2 pages':d.type==='Mehndi'?'Mehendi':d.type}　</span><em>Personalise →</em>
   </button>)}</div>
 </div>
 return <div className="stationeryStudio">
   <button onClick={()=>navigate(null)}>← All card designs</button>
   <div className="paperEdit">
    <div className="paperView">
     {design.suite&&<div className="suitePages" aria-label="Invitation pages">{pages.map((name,i)=><button key={name} aria-pressed={side===i} data-skipped={data.omitted.includes(i)} onClick={()=>flip(i)}>{data.omitted.includes(i)?'−':i+1} {name}</button>)}</div>}
     {design.photo&&<div className="paperBar">{['Cover','Details'].map((t,i)=><button key={t} aria-pressed={side===i} onClick={()=>flip(i)}>{t}</button>)}</div>}
     <Preview large design={design} data={data} photo={photo} side={side} onReady={loaded}/>
    </div>
    <div className="paperForm">
     <small>{design.type.toUpperCase()}　 /　 {design.price?'₹'+design.price:'Free'}</small>
     <h2>{design.name}{design.suite?' · '+pages[side]:''}</h2>
     {wedding&&side===0&&<details className="ssImport"><summary>Use details from My Wedding</summary>
       <p>{wedding.bride} &amp; {wedding.groom} · {wedding.date} · {wedding.venue}</p>
       <p>Replace the names, wedding date and venue. Ceremony dates move by the same number of days. Check each ceremony’s venue, times and RSVP deadline before exporting.</p>
       <button type="button" onClick={e=>{change(weddingDetails(data,wedding,weddingPage-2));e.currentTarget.closest('details').open=false}}>Apply wedding details</button>
     </details>}
     {design.suite&&<>
       <p>Select a page to edit or exclude it. Rename any ceremony to match your traditions. Names carry across the invitation. The cover uses the date and venue from the Wedding page.</p>
       {event&&side!==weddingPage&&<label className="includePage"><input type="checkbox" checked={!data.omitted.includes(side)} onChange={e=>change({omitted:e.target.checked?data.omitted.filter(i=>i!==side):[...data.omitted,side]})}/> Include this ceremony in the PDF</label>}
     </>}
     {design.photo&&<><label>{photo?'Replace your photo':'Replace sample photo'}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={pick}/></label>
     <p>Photos stay on your device. The visible photo is included in your export.</p>
     {photo&&<div className="paperCrop">{['zoom','x','y'].map((key,i)=><label key={key}>{['Zoom','Horizontal','Vertical'][i]}<input type="range" min={i?0:1} max={i?1:3} step=".01" value={data[key]} onChange={e=>{flip(0);change({[key]:+e.target.value})}}/></label>)}</div>}</>}
     <div className="paperFields">{(design.suite?suiteFields[side].map(([key,label])=>[key,label,['date','time'].includes(key)?undefined:['first','second'].includes(key)?26:54]):fields).map(([key,label,max],i)=><label key={key} style={{gridColumn:!design.suite&&i>=2&&i<=5?'auto':'1/-1'}}>{label}<input type={max?'text':key} maxLength={max} value={(design.suite?current:data)[key]||''} onFocus={()=>{if(design.photo&&(!i||i>4))flip(1)}} onChange={e=>edit(key,e.target.value)}/></label>)}
     <label>Name style<select value={data.classic?'Classic':'Script'} onChange={e=>change({classic:e.target.value==='Classic'})}><option>Script</option><option>Classic</option></select></label>
     <label>Ink colour<input type="color" value={data.color||design.ink} onChange={e=>change({color:e.target.value})}/></label></div>
     <p>{storageError?'Storage full. Changes are only in this tab.':'Text is saved in this browser. Reattach photos after refreshing.'} <button type="button" style={{textDecoration:'underline'}} onClick={()=>{if(confirm('Reset your saved card details and photo?')){set({...defaults,title:titles[design.type]});upload(null);flip(0)}}}>Reset draft</button></p>
     {notice}
     <div className="paperBar"><button disabled={!ready||busy} aria-pressed="true" onClick={()=>save(true)}>Download PDF{design.suite?' · '+count+' pages':design.photo?' · 2 pages':''}</button><button disabled={!ready||busy} onClick={()=>save(false)}>PNG · {design.suite?pages[side]:side?'Details':design.photo?'Cover':'Download'}</button></div>
     {busy&&<p role="status">Preparing your file…</p>}{error&&<p role="alert">{error}</p>}
    </div>
   </div>
 </div>
}
