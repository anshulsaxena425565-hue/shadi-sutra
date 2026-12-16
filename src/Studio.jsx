import Editor,{websites} from './CustomDesign'
import {useState,useEffect} from 'react'
import {LayoutDashboard,PanelsTopLeft,Files,Settings2,Archive,Users,CalendarDays,ShoppingBag,Mail,History,ArrowUpRight,Check,Download} from 'lucide-react'
import {seedTemplates} from './collection'
import {cardDesigns} from './cards/designs'
import {key,settings,base,catalogue,validate,saveFile,csv} from './lib/studio'
import './studio.css'

const tabs=[['Overview',LayoutDashboard],['Websites',PanelsTopLeft],['PDF & image cards',Files],['Storefront',Settings2],['Backups',Archive],['Customers',Users],['Weddings',CalendarDays],['Orders',ShoppingBag],['RSVPs',Mail],['Activity',History],['Workshop',PanelsTopLeft]]

export default function Studio({data,user,refresh,logout,records}){
 const [config,set]=useState(data.config),[saved,commit]=useState(config)
 const [tab,go]=useState(0),[search,find]=useState(''),[status,filter]=useState('All'),[message,say]=useState('')
 const groups=[websites(config),cardDesigns]
 const lists=groups.map(g=>catalogue(g,config))
 const items=lists.flat()
 const rows=(lists[tab-1]||[]).filter(t=>[t.name,t.type,t.style,t.religion].join(' ').toLowerCase().includes(search.toLowerCase().trim())&&(status==='All'||(status==='Hidden'?t.hidden:status==='Free'?t.price===0:!t.hidden)))
 const dirty=config!==saved
 useEffect(()=>{
   if(!dirty)return
   function warn(e){e.preventDefault();e.returnValue=''}
   window.addEventListener('beforeunload',warn)
   return ()=>window.removeEventListener('beforeunload',warn)
 },[dirty])
 function update(patch){set({...config,...patch});say('')}
 function change(id,patch){update({items:{...config.items,[id]:{...config.items[id],...patch}}})}
 function nav(n){go(n);find('');filter('All');say('');window.scrollTo(0,0)}
 async function save(){
   try{validate(config,groups);await refresh('/admin/config',{config,revision:data.revision});commit(config);say('Published to the live storefront.')}
   catch(e){say(e.message)}
 }
 async function restore(file){
   if(!file)return
   try{
    if(file.size>3000000)throw Error()
    const data=JSON.parse(await file.text())
    if(data.version!==1)throw Error()
    const copy={...base,items:{},custom:data.config.custom||[]}
    for(const k of Object.keys(base).filter(k=>k!=='items')){
     if(typeof data.config[k]!=='string'||data.config[k].length>250)throw Error()
     copy[k]=data.config[k]
    }
    for(const {id} of [...websites(copy),...cardDesigns]){
      const t=data.config.items[id]
      if(!t)continue
      const patch={}
      for(const k of ['name','price','hidden','featured','desc']){
       if(!(k in t))continue
       if(typeof t[k]!==({name:'string',price:'number',hidden:'boolean',featured:'boolean',desc:'string'})[k]||String(t[k]).length>500)throw Error()
       patch[k]=t[k]
      }
      copy.items[id]=patch
    }
    validate(copy,[websites(copy),cardDesigns]);set(copy);say('Backup loaded. Review the changes and save to apply.')
   }catch{say('Choose a valid ShaadiSutra catalogue backup.')}
 }
 const stats=[['Visible websites',lists[0].filter(t=>!t.hidden).length,1],['Visible cards',lists[1].filter(t=>!t.hidden).length,2],['Full wedding suites',lists[1].filter(t=>t.suite&&!t.hidden).length,2],['Free websites',lists[0].filter(t=>t.price===0).length,1]]
 return <div className="studioDesk">
  <aside><div className="deskLogo">श्री　ShaadiSutra</div><small>STUDIO ADMIN</small>
   <nav>{tabs.map(([label,Icon],i)=><button key={label} aria-pressed={tab===i} onClick={()=>nav(i)}><Icon size={17}/>{label}</button>)}</nav>
   <a href="/" target="_blank" rel="noopener">View storefront <ArrowUpRight size={16}/></a>
  <p style={{overflowWrap:"anywhere"}}>{user.email}</p><button onClick={logout}>Sign out</button></aside>
  <main>
   <header><div><small>SHAADISUTRA　 /　 LIVE STUDIO</small><h1>{tabs[tab][0]}</h1></div>
    <div>{dirty&&<button onClick={()=>{set(saved);say('Changes discarded.')}}>Discard</button>} <button className="deskSave" disabled={!dirty} onClick={save}><Check size={16}/> Save changes</button></div>
   </header>
   <p role="status" className="deskNotice">{message|| (dirty?'Unsaved changes. ':'')+'Changes go live across all devices when saved.'}</p>
   {tab===10&&<Editor {...{config,update,say}}/>}{tab>=5&&tab<10&&records(tabs[tab][0].toLowerCase())}{tab===0&&<>
    <div className="deskStats">{stats.map(([title,n,dest])=><button key={title} onClick={()=>{nav(dest);if(title==='Free websites')filter('Free');if(title==='Full wedding suites')find('Full PDF')}}>{title}<strong>{n}</strong></button>)}</div>
    <section className="deskHero"><small>THE COLLECTION</small><h2>Curate your storefront</h2><p>Set prices, choose the first three featured websites and manage the designs couples can browse.</p><button onClick={()=>nav(1)}>Manage websites →</button> <button onClick={()=>nav(2)}>Manage cards →</button></section>
    <section><h2>Wedding desk</h2><div className="deskStats">{['customers','weddings','orders','rsvps'].map((k,i)=><button key={k} onClick={()=>nav(i+5)}>{tabs[i+5][0]}<strong>{data[k].length}</strong></button>)}</div>
<p>{data.weddings.filter(w=>w.status==='published').length} live invitations · {data.rsvps.reduce((n,r)=>n+(r.attendance==='attending'?Number(r.guest_count):0),0)} guests attending · ₹{(data.orders.filter(o=>o.status==='paid').reduce((n,o)=>n+o.amount_paise,0)/100).toLocaleString('en-IN')} received</p>
<p>Cashfree · {data.payments?'Connected':'Credentials pending'}　/　Appwrite · Connected</p></section><section><h2>Recent activity</h2>{data.activity.slice(0,6).map(x=><p key={x.$id}>{x.action} · {x.subject} · {new Date(x.$createdAt).toLocaleString('en-IN')}</p>)}{!data.activity.length&&<p>Published changes and moderation actions will appear here.</p>}</section>
   </>}
   {(tab===1||tab===2)&&<>
    <div className="deskTools"><input type="search" placeholder="Search designs" aria-label="Search designs" value={search} onChange={e=>find(e.target.value)}/>
    <select aria-label="Visibility and pricing" value={status} onChange={e=>filter(e.target.value)}>{['All','Visible','Hidden','Free'].map(s=><option key={s}>{s}</option>)}</select>
    <button disabled={!rows.length} onClick={()=>saveFile(csv([['Name','Type','Price INR','Visible'],...rows.map(t=>[t.name,t.type||t.style,t.price,!t.hidden])]),'catalogue.csv','text/csv')}><Download size={16}/> Export CSV</button>
    <a href={tab===1?'/templates':'/cards'} target="_blank" rel="noopener">View collection ↗</a></div>
    <p>{rows.length} designs · Set the price to 0 for free. {tab===1&&'Choose up to three featured designs. Uncheck one to replace it.'}</p>
    {!rows.length&&<section>No matching designs. <button onClick={()=>nav(tab)}>Clear filters</button></section>}
    {rows.map(t=><section className="deskRow" key={t.id}>
      <img src={t.src||t.image} alt={t.name} loading="lazy"/>
      <div><small>{t.type||t.religion+' · '+t.style}</small>
      <div className="deskInputs"><label>Design name<input maxLength={tab===2?18:48} value={t.name} onChange={e=>change(t.id,{name:e.target.value})}/></label>
      <label>Price (₹)<input type="number" min="0" max="1000000" value={t.price} onChange={e=>change(t.id,{price:e.target.value===''?'':Number(e.target.value)})}/></label></div>
      {tab===1&&<label>Description<textarea rows="2" maxLength={480} value={t.desc} onChange={e=>change(t.id,{desc:e.target.value})}/></label>}
      <div className="deskTools"><label><input type="checkbox" checked={!t.hidden} onChange={()=>change(t.id,{hidden:!t.hidden})}/> Visible</label>
      {tab===1&&<label><input type="checkbox" checked={t.featured} disabled={t.hidden||(!t.featured&&lists[0].filter(x=>x.featured&&!x.hidden).length>=3)} onChange={()=>change(t.id,{featured:!t.featured})}/> Featured</label>}
      <button onClick={()=>{const copy={...config.items};delete copy[t.id];update({items:copy})}}>Restore default</button></div></div>
    </section>)}
   </>}
   {tab===3&&<section><h2>Homepage & contact</h2>
    {Object.entries({heading:'Headline',subtitle:'Second line',intro:'Introduction',announcement:'Announcement strip (optional)',contact:'Support email'}).map(([k,label])=><label key={k}>{label}<input maxLength={['heading','subtitle'].includes(k)?30:150} value={config[k]} onChange={e=>update({[k]:e.target.value})}/></label>)}
    <a href="/" target="_blank" rel="noopener">Open saved homepage ↗</a></section>}
   {tab===4&&<section><h2>Catalogue backup</h2><p>Includes storefront settings and design overrides. Wedding drafts and personal information are excluded.</p>
    <button onClick={()=>saveFile(JSON.stringify({version:1,config},null,2),'shaadisutra-studio.json','application/json')}>Download backup</button>
    <label>Restore from JSON<input type="file" accept=".json" onChange={e=>{restore(e.target.files[0]);e.target.value=''}}/></label>
    <button onClick={()=>{set({...base,custom:config.custom||[],items:Object.fromEntries((config.custom||[]).map(t=>[t.id,{hidden:true}]))});say('Defaults loaded. Save to apply or discard to undo.')}}>Restore all defaults</button></section>}
  </main>
 </div>
}
