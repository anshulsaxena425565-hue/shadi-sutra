import {test} from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/studio.js'
process.env.SS_ADMIN_ID='admin'
const rows=new Map()
const reply=(x,status=200)=>({status,ok:status===200,json:async()=>x})
global.fetch=async (url,{headers,body,method})=>{
 if(url.endsWith('/account'))return reply({$id:headers['X-Appwrite-JWT'],status:true})
 if(url.endsWith('/sessions/email'))return {ok:true,headers:{getSetCookie:()=>['a_session_6b2171dd000a4c1224ea=mock']}}
 if(url.includes('?'))return reply({rows:[...rows.values()].filter(x=>x.kind===JSON.parse(new URL(url).searchParams.get('queries[]')).values[0])})
 const id=url.split('/').pop()
 if(method==='GET')return rows.has(id)?reply(rows.get(id)):reply({},404)
 const {rowId=id,data}=JSON.parse(body)
 if(method==='POST'&&rows.has(rowId))return reply({},409)
 const row={...data,$id:rowId,$updatedAt:'rev'}
 rows.set(rowId,row);return reply(row)
}
async function request(route,user,body,slug){
 let code
 return handler({method:body?'POST':'GET',body,query:{route,slug},headers:{authorization:user?'Bearer '+user:'','content-type':'application/json'}},{setHeader(){},status(n){code=n;return this},json(data){return {code,...data}}})
}
test('Dashboard requires designated admin',async()=>{
 assert.equal((await request('/admin/dashboard')).code,401)
 assert.equal((await request('/admin/dashboard','someone')).code,403)
 assert.equal((await request('/admin/dashboard','admin')).code,200)
})
test('Free claim, private drafts, guest replies and suspension',async()=>{
 const templateId='satrangi'
 const {project}=await request('/save','couple',{templateId,wedding:{bride:'A',groom:'B',events:[]}})
 const publicRead=()=>request('/public-wedding',null,null,project.slug)
 assert.equal((await publicRead()).code,404)
 assert.equal((await request('/claim-free','couple',{templateId,price:0})).code,409)
 await request('/admin/config','admin',{config:{items:{satrangi:{price:0}}}})
 const {orderId}=await request('/claim-free','couple',{templateId})
 assert.ok(orderId)
 assert.notEqual((await request('/publish','other',{orderId})).code,200)
 assert.equal((await request('/publish','couple',{orderId})).code,200)
 assert.equal((await publicRead()).code,200)
 const guest={projectId:project.$id,attendance:'attending',guestCount:2,name:'Guest'}
 assert.equal((await request('/rsvp',null,guest)).code,200)
 assert.equal((await request('/my-rsvps','other')).rows.length,0)
 assert.equal((await request('/my-rsvps','couple')).rows.length,1)
 await request('/admin/action','admin',{id:project.$id,status:'suspended'})
 assert.equal((await publicRead()).code,404)
 assert.equal((await request('/publish','couple',{orderId})).code,403)
})
