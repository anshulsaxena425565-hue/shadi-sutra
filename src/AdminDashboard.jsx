import {useEffect,useState} from 'react'
import {loginAccount,getCurrentUser,logoutAccount,adminRequest} from './lib/appwrite'
import {base,csv,saveFile} from './lib/studio'
import Studio from './Studio'
import './admin.css'
const fields={
 customers:['name','email','status','$createdAt','owner_id'],
 weddings:['title','template_id','status','slug','owner_id','$updatedAt'],
 orders:['$id','amount_paise','status','template_id','owner_id','$createdAt'],
 rsvps:['guest_name','guest_email','attendance','guest_count','note','project_id'],
 activity:['action','subject','$createdAt','actor']
}
export default function AdminDashboard(){
 const [user,setUser]=useState(null),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[data,setData]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
 async function load(){
  setBusy(true)
  try{
   const d=await adminRequest('/admin/dashboard')
   setData({...d,config:{...base,...d.config}});setError('')
  }catch(e){setData(null);setError(e.message)}finally{setBusy(false)}
 }
 useEffect(()=>{let live=true;getCurrentUser().then(u=>{if(live&&u){setUser(u);load()}});return()=>{live=false}},[])
 async function logout(){await logoutAccount();location.replace('/admin')}
 async function refresh(path,body){
  if(busy)throw Error('Please wait for the current change.')
  setBusy(true)
  try{await adminRequest(path,{method:'POST',data:body});await load()}finally{setBusy(false)}
 }
 if(!user)return <div className="admin-login"><form onSubmit={async e=>{e.preventDefault();setBusy(true);setError('');try{await loginAccount({email,password});const u=await getCurrentUser();if(!u)throw new Error('No active session was created. Please try again.');setUser(u);setPassword('');await load();}catch(e){setError(e.message||'Administrator sign-in failed.')}finally{setBusy(false)}}}><div className="admin-brand">श्री <b>ShaadiSutra</b></div><span className="admin-eyebrow">ADMINISTRATOR ACCESS</span><h1>Welcome back.</h1><p>Use your existing Social Post account to manage ShaadiSutra.</p><label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required/></label>{error&&<p className="admin-error">{error}</p>}<button className="admin-primary" disabled={busy}>{busy?'Signing in…':'Sign in securely'}</button><button type="button" className="admin-secondary" disabled={busy} onClick={async()=>{setBusy(true);setError('');try{await logoutAccount();setUser(null);setData(null);setPassword('');setError('Any existing browser session has been cleared. You can now sign in with the admin account.')}catch(e){setError(e.message||'Could not clear the active session.')}finally{setBusy(false)}}}>Sign out / clear existing session</button><a href={import.meta.env.BASE_URL}>Back to website</a></form></div>
 if(!data)return <div className="admin-login"><form onSubmit={e=>e.preventDefault()}><h1>ShaadiSutra</h1><p role="status">{error||'Checking studio access…'}</p><button disabled={busy} onClick={load}>Retry</button><button onClick={logout}>Switch account</button></form></div>
 function records(k){
  function controls(row){
   const options={customers:row.owner_id===user.$id?[]:[row.status==='blocked'?'active':'blocked'],weddings:row.status==='published'?['draft','suspended']:['published','suspended'].filter(v=>row.status!==v),orders:row.status==='pending'?['cancelled']:[],rsvps:[row.attendance==='attending'?'not_attending':'attending'],activity:[]}[k]
   return <>{row.slug&&row.status==='published'&&<a href={'/?invite='+row.slug} target="_blank" rel="noopener">View</a>}{options.map(status=><button disabled={busy} key={status} onClick={async()=>{
    if(!confirm('Change '+(row.title||row.email||row.guest_name||row.$id)+' to '+status.replaceAll('_',' ')+' in ShaadiSutra?'+(status==='published'?' This makes the invitation public, including complimentary access.':'')))return
    try{await refresh('/admin/action',{id:row.$id,status})}catch(e){alert(e.message)}
   }}>{({published:'Publish',draft:'Unpublish',blocked:'Pause access',active:'Restore access',suspended:'Suspend',cancelled:'Cancel pending',attending:'Attending',not_attending:'Declined'})[status]}</button>)}</>
  }
  return <section className="ss-ledger"><button disabled={busy} onClick={load}>Refresh records</button><AdminRows key={k} rows={data[k]} fields={fields[k]} actions={controls}/></section>
 }
 return <Studio {...{data,user,refresh,logout,records}}/>
}
function AdminRows({rows=[],fields=[],actions}){
 const [q,search]=useState(''),[page,move]=useState(0),[sort,order]=useState(null)
 const label=f=>f==='amount_paise'?'Amount (INR)':f.replace('$','').replaceAll('_',' ')
 const value=(row,f)=>f==='amount_paise'?Number(row[f]||0)/100:f.startsWith("$")&&f.endsWith("At")?new Date(row[f]).toLocaleString("en-IN"):String(row[f]??"")
 const filtered=rows.map(r=>({...r,...r.data})).filter(r=>fields.some(f=>String(value(r,f)).toLowerCase().includes(q.trim().toLowerCase())))
 if(sort)filtered.sort((a,b)=>sort.dir*String(value(a,sort.f)).localeCompare(String(value(b,sort.f)),'en',{numeric:true}))
 const last=Math.max(0,Math.ceil(filtered.length/15)-1),current=Math.min(page,last)
 function download(){
   const sheet=[fields.map(label),...filtered.map(row=>fields.map(f=>value(row,f)))]
   saveFile(csv(sheet),'shaadisutra-records.csv','text/csv;charset=utf-8')
 }
 return <><div className="admin-toolbar"><input type="search" aria-label="Search records" placeholder="Search records" value={q} onChange={e=>{search(e.target.value);move(0)}}/><span>{filtered.length} records</span><button className="admin-secondary" disabled={!filtered.length} onClick={download}>Export CSV</button></div>
 <div className="admin-table-wrap"><table><thead><tr>{fields.map(f=><th key={f}><button onClick={()=>{order({f,dir:sort?.f===f?-sort.dir:1});move(0)}}>{label(f)} {sort?.f===f?(sort.dir===1?'↑':'↓'):'↕'}</button></th>)}<th>Actions</th></tr></thead>
 <tbody>{filtered.slice(current*15,current*15+15).map((r,i)=><tr key={r.$id||i}>{fields.map(f=><td key={f}>{f==='amount_paise'?'₹'+value(r,f).toLocaleString('en-IN'):value(r,f)||'—'}</td>)}<td>{actions(r)}</td></tr>)}</tbody></table>
 {!filtered.length&&<p>{q?'No matching records.':'No records yet.'}</p>}</div>
 {last>0&&<div className="admin-toolbar"><button disabled={!current} onClick={()=>move(current-1)}>Previous</button>Page {current+1} of {last+1}<button disabled={current===last} onClick={()=>move(current+1)}>Next</button></div>}</>
}
