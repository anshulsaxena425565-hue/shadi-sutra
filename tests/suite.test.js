import test from 'node:test'
import assert from 'node:assert/strict'
import {drawSuite,pages,frames,pdfPages,suiteDefaults,suiteFields,weddingPage} from '../src/cards/suite.js'
test('both suites draw all ceremonies and retain the wedding date when pages are skipped',()=>{
 const data={...suiteDefaults,title:'Wedding',host:'Welcome',first:'A',second:'B'}
 assert.equal(pages.length,16)
 assert.equal(suiteFields.length,pages.length)
 assert.equal(pdfPages([]).length,16)
 const omit=['Lagun','Mehendi'].map(name=>pages.indexOf(name))
 assert.ok(omit.every(i=>i>1))
 const order=pdfPages([...omit,weddingPage])
 assert.equal(order.length,14)
 assert.ok(order.includes(weddingPage))
 for(const lotus of [true,false])for(const [side,name] of pages.entries()){
   const text=[]
   assert.ok([0,1,2,3].includes(frames[side]))
   drawSuite({lotus,side,data,line:v=>text.push(v),ornament:()=>{}})
   assert.ok(text.every(v=>typeof v==='string'),name)
   if(side===0)assert.match(text.join(' '),/19 February 2027/i)
   if(omit.includes(side))assert.ok(text.includes(data.events[side-2].title))
 }
})
