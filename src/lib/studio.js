export const key='ss-studio-v1'
export const base={heading:'Seven vows.',subtitle:'One story.',intro:'A wedding website for your story, your celebrations and everyone you love.',contact:'hello@shaadisutra.in',announcement:'',items:{}}
export function settings(){
 try{return {...base,...JSON.parse(localStorage.getItem(key))}}catch{return base}
}
export function catalogue(list,config){
 return list.map(t=>{
   const change=config.items[t.id]||{}
   const price=change.price??t.price
   return {...t,name:change.name??t.name,desc:change.desc??t.desc,price,isFree:price===0,hidden:!!change.hidden,featured:change.featured??['gulabi-mahal','viren-yukti','muslim-original'].includes(t.id)}
 })
}
export function validate(config,groups){
 if(!config.items||!config.heading?.trim()||!config.subtitle?.trim()||!config.intro?.trim()||!/^\S+@\S+\.\S+$/.test(config.contact))throw Error('Complete the homepage fields and contact email.')
 for(const group of groups){
   const rows=catalogue(group,config)
   if(rows.every(t=>t.hidden))throw Error('Keep at least one design visible in each collection.')
   if(rows.some(t=>!t.name.trim()||!Number.isInteger(t.price)||t.price<0||t.price>1000000))throw Error('Enter a name and a whole rupee price between ₹0 and ₹10,00,000.')
 }
}
export function saveFile(text,name,type){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type}))
 a.download=name
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function csv(rows){
 return rows.map(row=>row.map(v=>{
   let s=String(v??'')
   if(/^\s*[=+@-]/.test(s))s="'"+s
   return '"'+s.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
}
