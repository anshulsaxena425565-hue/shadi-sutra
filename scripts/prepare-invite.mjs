// Source: https://virenyuktiwedding.vercel.app/ . Keep its layout isolated from storefront CSS.
import { createHash } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'node:fs/promises'
import { dirname } from 'node:path'
const origin = 'https://virenyuktiwedding.vercel.app/'
const out = 'public/templates/viren-yukti/'
const pinned = {
 'index.html':'4f37f9fbe5582a765bb369d1a77b589a0f6a15de18d94cba2bdc500cbab8e5a7',
 'css/style.css':'a2e2135911b51219add63cfea8edb5613b393f15cccc34c94d2c74d6b37e0d1a',
 'js/main.js':'eee81209eeea02b95c2ef2f46acc6cc6e9b5f349c98c2417a880109b222843f5',
 'js/sakura.js':'403cdb8eb924ff92bb49597a078979d9217f2c0640164c283e30ffe05b6479e4'
}
async function retrieve(path) {
 const target = '.invite-cache/'+path
 const valid = bytes => pinned[path] ? createHash('sha256').update(bytes).digest('hex')===pinned[path] : bytes.length>0
 const cache = await readFile(target).catch(()=>null)
 if(cache && valid(cache)) return cache
 for(let attempt=0;attempt<3;attempt++){
  try {
   const res=await fetch(origin+(path==='index.html'?'':path),{signal:AbortSignal.timeout(18000)})
   if(res.status===404 && /event-(mehendi|sangeet|wedding)\.png|corner-floral\.png|og\.jpg/.test(path)) return null
   if(!res.ok || (!pinned[path] && !/^(image|audio|application\/octet-stream)/.test(res.headers.get('content-type')||''))) throw Error(path+' '+res.status)
   const bytes=Buffer.from(await res.arrayBuffer())
   if(!valid(bytes)) throw Error('Review upstream changes to '+path)
   await mkdir(dirname(target),{recursive:true})
   await writeFile(target,bytes)
   return bytes
  } catch(e){ if(attempt===2) throw e }
 }
}
async function save(path,content){
 await mkdir(dirname(out+path),{recursive:true})
 await writeFile(out+path,content)
}
const files={}
await Promise.all(Object.keys(pinned).map(async p=>{ files[p]=(await retrieve(p)).toString() }))
const assets=[...new Set(Object.values(files).join(' ').match(/assets\/[\w./-]+/g))].filter(p=>p!=='assets/photos/01.jpg')
await Promise.all(Array.from({length:6},async()=>{
 while(assets.length){
  const path=assets.pop()
  const data=await retrieve(path)
  if(data) await save(path,data)
 }
}))
const adapter = await readFile('scripts/viren-data.js','utf8')
let js=files['js/main.js'].replace(/(phone|show|rsvpPhone):\s*"[^"]*"/g,'$1: ""')
js=js
 .replace(/(const CONFIG = \{[\s\S]*?\n\};)/, m=>m+'\n'+adapter+'\n')
 .replace('}, Bareilly`','}${esc(customCity)}`')
 .replace('+ ", Bareilly"', '+ customCity')
 .replace('"6 December 2026"', 'displayDate')
 .replace('&dates=20261205/20261207','&dates=" + calendarDays + "')
 .replace(/(\$\("#venues"\)\.innerHTML = )([\s\S]*?);/, '$1personal ? CONFIG.events.map(e=>vcard(e.name,e.venue,e.date+" · "+e.time)).join("") : $2;')
if(!js.includes('const personal =')) throw Error('Invitation config not found')
files['js/main.js']=js
for(const [p,source] of Object.entries(files)) await save(p,source)
console.log('Viren & Yukti invitation ready')
