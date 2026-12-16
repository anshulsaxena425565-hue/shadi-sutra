import {randomUUID,createHash} from 'node:crypto'
import prices from '../api-defaults.js'
const project='6b2171dd000a4c1224ea', host='https://sgp.cloud.appwrite.io/v1', site='https://shadi-sutra.bucketproducts.com'
const common={'X-Appwrite-Project':project,'content-type':'application/json'}
const fail=(status,message)=>{throw Object.assign(new Error(message),{status})}
let active
async function session(){
 const r=await fetch(host+'/account/sessions/email',{method:'POST',headers:common,body:process.env.SS_SERVICE})
 const cookie=r.headers.getSetCookie().map(v=>v.split(';')[0]).find(v=>v.startsWith('a_session_'+project+'='))
 if(!r.ok||!cookie)fail(503,'Studio connection unavailable ('+r.status+').')
 return cookie
}
async function db(path='',method='GET',body,table='ss_records',retry=true){
 active??=session().catch(e=>{active=null;throw e})
 const r=await fetch(host+'/tablesdb/publishing/tables/'+table+'/rows'+path,{headers:{...common,cookie:await active},method,body:JSON.stringify(body)})
 if(r.status===401&&retry){active=null;return db(path,method,body,table,false)}
 if(r.status===404&&method==='GET'&&path.startsWith('/'))return null
 if(!r.ok){console.error('studio',r.status,(await r.json()).type);fail(r.status===409?409:503,'Unable to access this record ('+r.status+').')}
 return r.json()
}
const valid=id=>{if(!/^[\w-]{1,36}$/.test(id||''))fail(400,'Invalid identifier');return id}
const unpack=r=>r&&({...JSON.parse(r.payload),$id:r.$id,$createdAt:r.$createdAt,$updatedAt:r.$updatedAt,kind:r.kind})
const get=async id=>unpack(await db('/'+valid(id)))
async function put(kind,id,value,create=false,table='ss_records'){
 valid(id)
 const {kind:ignored,$id,$createdAt,$updatedAt,...data}=value
 return unpack(await db(create?'':'/'+id,create?'POST':'PATCH',{...(create?{rowId:id}:{}),data:{kind,payload:JSON.stringify(data)}},table))
}
async function list(kind,table='ss_records'){
 const out=[]
 for(;;){
 const params=new URLSearchParams()
 const queries=[{method:'equal',attribute:'kind',values:[kind]},{method:'orderDesc',attribute:'$createdAt'},{method:'limit',values:[100]}]
 if(out.length)queries.push({method:'cursorAfter',values:[out.at(-1).$id]})
 queries.forEach(q=>params.append('queries[]',JSON.stringify(q)))
 const {rows}=await db('?'+params,'GET',undefined,table)
 out.push(...rows.map(unpack))
 if(rows.length<100||table==='ss_audit')return out
 }
}
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,32)
const payments=!!(process.env.CASHFREE_CLIENT_ID&&process.env.CASHFREE_CLIENT_SECRET)
async function cash(path,body){
 if(!payments)fail(503,'Paid checkout is not enabled. Your draft is saved.')
 const r=await fetch('https://sandbox.cashfree.com/pg/orders'+path,{method:body?'POST':'GET',headers:{'x-api-version':'2025-01-01','x-client-id':process.env.CASHFREE_CLIENT_ID,'x-client-secret':process.env.CASHFREE_CLIENT_SECRET,'content-type':'application/json'},body:JSON.stringify(body)})
 if(!r.ok)fail(502,'Unable to confirm with Cashfree.')
 return r.json()
}
export default async function handler(req,res){
 res.setHeader('Cache-Control','private, no-store')
 try{
 const {route,slug}=req.query,b=req.body||{},send=x=>res.status(200).json(x)
 if(!['GET','POST'].includes(req.method))fail(405,'Unsupported method')
 const post=()=>{if(req.method!=='POST'||!req.headers['content-type']?.includes('application/json'))fail(405,'JSON POST required')}
 const config=async()=>await get('storefront')||{config:{items:{}}}
 if(route==='/catalog')return send({config:(await config()).config,payments})
 if(route==='/public-wedding'||route==='/rsvp'){
 const w=await get(route==='/rsvp'?b.projectId:slug)
 if(w?.kind!=='weddings'||w.status!=='published')fail(404,'Invitation unavailable.')
 if(route==='/public-wedding')return send({projectId:w.$id,wedding:w.wedding,templateId:w.template_id,title:w.title})
 post()
 const name=String(b.name||'').trim().slice(0,120)
 if(name.length<2||!['attending','not_attending'].includes(b.attendance)||!Number.isInteger(b.guestCount)||b.guestCount<1||b.guestCount>20)fail(400,'Check your name and guest count.')
 const key=hash('reply'+w.$id+name.toLowerCase()+String(b.email||'')+Math.floor(Date.now()/60000))
 await put('rsvps',key,{project_id:w.$id,owner_id:w.owner_id,guest_name:name,guest_email:String(b.email||'').slice(0,254),attendance:b.attendance,guest_count:b.guestCount,note:String(b.note||'').slice(0,1000)},true)
 return send({success:true})
 }
 if(!req.headers.authorization?.startsWith('Bearer '))fail(401,'Sign in to continue.')
 const auth=await fetch(host+'/account',{headers:{...common,'X-Appwrite-JWT':req.headers.authorization.slice(7)}})
 if(!auth.ok)fail(401,'Sign in again.')
 const user=await auth.json(),uid=user.$id
 if(!uid||!user.status)fail(403,'Account unavailable.')
 const admin=uid===process.env.SS_ADMIN_ID
 if(route?.startsWith('/admin/')){
 if(!admin)fail(403,'Administrator access required.')
 if(route==='/admin/dashboard'){
 const [settings,customers,weddings,orders,rsvps,activity]=await Promise.all([config(),list('customers'),list('weddings'),list('orders'),list('rsvps'),list('activity','ss_audit')])
 return send({config:settings.config,revision:settings.$updatedAt,customers,weddings:weddings.map(({wedding,...w})=>w),orders,rsvps,activity,payments})
 }
 post()
 let action,subject
 if(route==='/admin/config'){
 const prev=await config()
 if(prev.$updatedAt!==b.revision)fail(409,'Another edit was saved. Reload before saving.')
 if(!b.config?.items||typeof b.config.items!=='object'||JSON.stringify(b.config).length>2800000)fail(400,'Invalid settings.')
 if(!Array.isArray(b.config.custom||[])||(b.config.custom||[]).some(d=>!/^custom-[a-f0-9-]+$/.test(d.id)||!Array.isArray(d.variables)||typeof d.html!=='string'||!Array.isArray(d.tags)||!d.custom))fail(400,'Invalid custom design.')
 for(const item of Object.values(b.config.items))if(item.price!==undefined&&(!Number.isSafeInteger(item.price)||item.price<0||item.price>1000000))fail(400,'Invalid price.')
 await put('settings','storefront',{config:b.config},!prev.$id)
 action='Updated catalogue';subject='Storefront'
 }else if(route==='/admin/action'){
 const row=await get(b.id)
 const choices={customers:['active','blocked'],weddings:['published','draft','suspended'],rsvps:['attending','not_attending'],orders:['cancelled']}
 if(!row||!choices[row.kind]?.includes(b.status)||row.kind==='orders'&&row.status!=='pending'||row.kind==='customers'&&row.owner_id===uid)fail(400,'Action unavailable.')
 await put(row.kind,row.$id,row.kind==='rsvps'?{...row,attendance:b.status}:{...row,status:b.status})
 action=row.kind+' → '+b.status;subject=row.$id
 }else fail(404,'Unknown action.')
 await put('activity',randomUUID(),{action,subject,actor:uid},true,'ss_audit')
 return send({success:true})
 }
 const customerId=hash('customer:'+uid),wid=hash('wedding:'+uid)
 let customer=await get(customerId)
 if(customer?.status==='blocked')fail(403,'Your ShaadiSutra account is paused.')
 if(route==='/mine'){
 if(!customer&&!admin)await put('customers',customerId,{owner_id:uid,email:user.email,name:user.name,status:'active'},true).catch(e=>{if(e.status!==409)throw e})
 const w=await get(wid)
 return send({project:w&&{...w,wedding:undefined,wedding_data:JSON.stringify(w.wedding)}})
 }
 if(route==='/orders'||route==='/my-rsvps'){
 const rows=await list(route==='/orders'?'orders':'rsvps')
 return send({rows:rows.filter(x=>x.owner_id===uid)})
 }
 post()
 const w=await get(wid)
 const tid=b.templateId||w?.template_id
 const settings=(await config()).config, item=settings.items[tid],custom=settings.custom?.find(t=>t.id===tid)
 if((!Object.hasOwn(prices,tid)&&!custom)||item?.hidden)fail(400,'Choose an available template.')
 if(w?.status==='suspended')fail(403,'This invitation is suspended.')
 const amount=(item?.price??prices[tid]??0)*100
 if(route==='/save'){
 const d=b.wedding
 if(!d||typeof d.bride!=='string'||typeof d.groom!=='string'||!Array.isArray(d.events)||JSON.stringify(d).length>3000000)fail(400,'Check the couple details and reduce photo size if needed.')
 const row=await put('weddings',wid,{title:(d.bride+' & '+d.groom).slice(0,150),slug:wid,owner_id:uid,template_id:tid,status:w?.template_id===tid?w.status:'draft',wedding:d},!w)
 return send({project:{...row,wedding_data:JSON.stringify(d),wedding:undefined}})
 }
 if(!w||w.template_id!==tid)fail(400,'Save your wedding first.')
 if(route==='/claim-free'||route==='/create-order'){
 if((amount===0)!==(route==='/claim-free'))fail(409,'Refresh the template pricing.')
 const orderId=hash(randomUUID())
 let paymentSessionId
 if(amount){
 if(!/^\d{10}$/.test(b.phone))fail(400,'Enter a ten-digit phone number.')
 const result=await cash('',{order_id:orderId,order_amount:amount/100,order_currency:'INR',customer_details:{customer_id:uid,customer_email:user.email,customer_phone:b.phone},order_meta:{return_url:site+'/?payment=return&order_id={order_id}'}})
 paymentSessionId=result.payment_session_id
 }
 await put('orders',orderId,{owner_id:uid,project_id:wid,template_id:tid,status:amount?'pending':'paid',amount_paise:amount,currency:'INR'},true)
 return send({orderId,paymentSessionId})
 }
 const order=await get(b.orderId)
 if(order?.kind!=='orders'||order.owner_id!==uid||order.template_id!==tid||order.project_id!==wid)fail(403,'Order unavailable.')
 if(route==='/verify'){
 if(order.status==='pending'){
 const result=await cash('/'+order.$id)
 if(result.order_id===order.$id&&result.order_status==='PAID'&&result.order_currency==='INR'&&Number(result.order_amount)*100===order.amount_paise)await put('orders',order.$id,{...order,status:'paid'})
 }
 return send({paid:(await get(order.$id)).status==='paid'})
 }
 if(route==='/publish'&&order.status==='paid'){
 await put('weddings',wid,{...w,status:'published'})
 return send({url:site+'/?invite='+wid})
 }
 fail(403,'Verified order required.')
 }catch(e){return res.status(e.status||500).json({message:e.status?e.message:'Studio unavailable. Try again shortly.'})}
}
