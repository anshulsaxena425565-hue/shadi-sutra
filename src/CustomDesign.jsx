import {useState} from 'react'
import {seedTemplates} from './collection'
const example='<main><p>{{welcome}}</p><h1>{{bride}} &amp; {{groom}}</h1><p>{{wedding_date}}</p><p>{{venue}}</p></main>'
const blank={name:'',image:'',html:example,css:'body { background: #fffaec; color: #63132f; text-align: center; padding: 15vh 5vw; font: 22px Georgia; }',js:'',variables:[]}
const escape=v=>String(v||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;')
export function CustomDesign({design,data}){
 const vars={...Object.fromEntries(design.variables.map(v=>[v.key,data.extra?.[v.key]||v.defaultValue])),...data,wedding_date:data.date}
 const html=design.html.replace(/{{(\w+)}}/g,(_,key)=>escape(vars[key]))
 const doc=`<!DOCTYPE html><meta name="viewport" content="width=device-width"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src https: data:; font-src https: data:; base-uri 'none'; form-action 'none'"><style>${design.css}</style>${html}<script>${design.js}</script>`
 return <iframe sandbox="allow-scripts" referrerPolicy="no-referrer" title={design.name||'Design preview'} style={{width:'100%',height:'85vh',border:0}} srcDoc={doc}/>
}
export default function Editor({config,update,say}){
 const [form,set]=useState(blank)
 const patch=x=>set({...form,...x})
 const designs=config.custom||[]
 function save(){
  if(!form.name.trim()||!form.html.trim()||form.image&&!/^https:\/\//.test(form.image))return say('Enter a name, HTML and an optional HTTPS cover URL.')
  if(form.variables.some(v=>!/^\w+$/.test(v.key)||!v.label)||new Set(form.variables.map(v=>v.key)).size!==form.variables.length)return say('Each field needs a unique key and a label.')
  const design={...form,id:form.id||'custom-'+crypto.randomUUID().slice(0,12),custom:true,tags:['Studio'],price:0,religion:'Hindu',style:'Traditional',accent:'#751b37',palette:'Ivory',desc:''}
  const custom=[...designs.filter(d=>d.id!==design.id),design]
  update({custom,items:form.id?config.items:{...config.items,[design.id]:{hidden:true}}})
  set(design);say('Added to Websites. Review visibility and pricing there, then save changes.')
 }
 return <section className="ss-source"><h2>Template workshop</h2>
 <select value={form.id||''} onChange={e=>set(designs.find(d=>d.id===e.target.value)||blank)}><option value="">New design</option>{designs.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}</select>
 <label>Design name<input value={form.name} onChange={e=>patch({name:e.target.value})}/></label>
 <label>Cover image URL<input placeholder="https://" value={form.image} onChange={e=>patch({image:e.target.value})}/></label>
 <p>Use {'{{bride}}, {{groom}}, {{wedding_date}}, {{venue}}'} or add fields below. Upload only trusted designs.</p>
 <input type="file" multiple accept=".html,.css,.js" onChange={async e=>{const parts={};for(const f of e.target.files){const ext=f.name.split('.').pop().toLowerCase();if(!['html','css','js'].includes(ext)||f.size>300000)return say('Choose HTML, CSS or JS up to 300 KB each.');parts[ext]=await f.text()}patch(parts)}}/>
 {['html','css','js'].map(k=><label key={k}>{k.toUpperCase()}<textarea rows={5} maxLength={300000} value={form[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
 {form.variables.map((v,i)=><div className="deskTools" key={i}>{['key','label','defaultValue'].map(k=><input key={k} placeholder={k} aria-label={k} value={v[k]} onChange={e=>patch({variables:form.variables.map((x,j)=>i===j?{...x,[k]:e.target.value}:x)})}/>)}<button onClick={()=>patch({variables:form.variables.filter(x=>x!==v)})}>Remove</button></div>)}
 <button onClick={()=>patch({variables:[...form.variables,{key:'',label:'',defaultValue:''}]})}>Add field</button>
 <button className="deskSave" onClick={save}>Apply to catalogue</button>
 <CustomDesign design={form} data={{bride:'Aadhya',groom:'Vihaan',date:'12 December 2027',venue:'Udaipur',welcome:'With our families'}}/></section>
}
export const websites=config=>[...seedTemplates,...(config.custom||[]).map(t=>({...t,image:t.image||seedTemplates[0].image}))]
