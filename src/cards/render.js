import {drawSuite,pages,frames,pdfPages} from './suite'
const images=new Map()
export function image(url){
  if(!images.has(url)){
    const img=new Image()
    img.src=url
    images.set(url,img.decode().then(()=>img))
  }
  return images.get(url)
}
export const fonts=Promise.allSettled(['Great Vibes','Playfair Display','DM Sans','Tiro Devanagari Hindi'].map(f=>document.fonts.load('48px "'+f+'"')))
export function paint(canvas,design,data,photo,side){
  const c=canvas.getContext('2d')
  c.setTransform(canvas.width/1000,0,0,canvas.height/1500,0,0)
  c.drawImage(design.art,0,0,1000,1500)
  c.textAlign='center'
  c.textBaseline='middle'
  const ink=data.color||design.ink
  const serif='"Playfair Display","Tiro Devanagari Hindi",Georgia,serif'
  const script=data.classic?serif:'"Great Vibes",'+serif
  const sans='"DM Sans","Tiro Devanagari Hindi",sans-serif'
  function line(value,y,size,width,font=serif,color=ink){
    c.fillStyle=color
    c.font=size+'px '+font
    const scale=Math.min(1,width/Math.max(1,c.measureText(value).width))
    c.font=size*scale+'px '+font
    c.fillText(value,500,y,width)
  }
  function ornament(y){
    c.fillStyle='#ab752b'
    c.fillRect(355,y,115,2)
    c.fillRect(530,y,115,2)
    line('❧',y,45,60,'serif','#ab752b')
  }
  if(design.suite){
    const frame=frames[side]
    const top=(design.lotus?[352,390,310,365]:[290,422,405,360])[frame]
    const bottom=(design.lotus?[885,1050,855,965]:[890,930,966,912])[frame]
    const y=n=>top+(n-340)*(bottom-top)/680
    return drawSuite({lotus:design.lotus,data,side,line:(v,n,size,...args)=>line(v,y(n),size*.88,...args),ornament:n=>ornament(y(n)),script,serif,sans})
  }
  const date=data.date?new Date(data.date+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'}):''
  const time=data.time?new Date('2000-01-01T'+data.time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):''
  const names=[data.first.trim(),data.second.trim()].filter(Boolean)
  if(design.photo&&!side){
    c.save()
    c.beginPath()
    c.arc(500,550,300,Math.PI,2*Math.PI)
    c.lineTo(800,945);c.lineTo(200,945);c.closePath()
    c.clip()
    const k=Math.max(600/photo.width,695/photo.height)*data.zoom
    const w=photo.width*k,h=photo.height*k
    c.drawImage(photo,200-(w-600)*data.x,250-(h-695)*data.y,w,h)
    c.restore()
    c.strokeStyle='#bf903b';c.lineWidth=8;c.stroke()
    line(data.title.toUpperCase(),1010,33,560,sans)
    line(names.join(' & '),1130,104,590,script)
    line(date.toUpperCase(),1240,36,540,serif)
    return
  }
  const {top,bottom,width}=design
  const at=n=>top+(bottom-top)*n
  const scale=Math.min(1.1,(bottom-top)/760)
  line(data.host,at(.01),32*scale,width,sans)
  line(data.title.toUpperCase(),at(.117),43*scale,width,serif)
  if(names.length===2){
    line(names[0],at(.272),124*scale,width,script)
    line('&',at(.362),56*scale,width,serif,'#a97529')
    line(names[1],at(.485),124*scale,width,script)
  }else line(names.join(''),at(.365),145*scale,width,script)
  ornament(at(.589))
  line([date,time].filter(Boolean).join('  •  '),at(.678),40*scale,width,sans)
  line(data.venue,at(.797),48*scale,width)
  line(data.address,at(.887),32*scale,width,sans)
  line(data.note,at(1),39*scale,width,serif)
}
function encode(canvas,type){
  return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('Encoding failed')),type,.98))
}
export async function download(design,data,photo,side,pdf){
  const canvas=document.createElement('canvas')
  canvas.width=1500;canvas.height=2250
  if(design.suite&&!pdf)design={...design,art:await image(design.frames[frames[side]])}
  let file
  if(pdf){
    const {PDFDocument}=await import('pdf-lib')
    const doc=await PDFDocument.create()
    const order=design.suite?pdfPages(data.omitted):design.photo?[0,1]:[0]
    for(const page of order){
      if(design.suite)design={...design,art:await image(design.frames[frames[page]])}
      paint(canvas,design,data,photo,page)
      const jpg=await doc.embedJpg(await (await encode(canvas,'image/jpeg')).arrayBuffer())
      doc.addPage([360,540]).drawImage(jpg,{width:360,height:540})
    }
    file=new Blob([await doc.save()],{type:'application/pdf'})
  }else{
    paint(canvas,design,data,photo,side)
    file=await encode(canvas,'image/png')
  }
  const a=document.createElement('a')
  a.href=URL.createObjectURL(file)
  a.download=design.name+(pdf?'.pdf':design.suite?'-'+pages[side]+'.png':side?'-details.png':'.png')
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
