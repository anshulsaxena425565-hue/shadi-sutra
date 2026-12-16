import test from 'node:test'
import assert from 'node:assert/strict'
import {base,validate,catalogue,csv} from '../src/lib/studio.js'
const list=[{name:'Lotus',id:'one',price:199}]
test('free and hidden flags do not change original templates',()=>{
 const config={...base,items:{one:{price:0,hidden:true}}}
 assert.equal(catalogue(list,config)[0].isFree,true)
 assert.equal(list[0].price,199)
 assert.throws(()=>validate(config,[list]))
})
test('validates prices and prevents spreadsheet formulas',()=>{
 validate(base,[list])
 for(const price of [-1,1.5,'',1000001])assert.throws(()=>validate({...base,items:{one:{price}}},[list]))
 assert.equal(csv([['=1+1','a"b']]),'"\'=1+1","a""b"')
})
import {weddingDetails} from '../src/lib/studio.js'
test('copying a draft preserves ritual spacing across month boundaries',()=>{
 const original={events:[{date:'2027-02-18'},{date:'2027-02-19'}]}
 const result=weddingDetails(original,{date:'2027-03-01',bride:'Sita',venue:'Palace'},1)
 assert.equal(result.events[0].date,'2027-02-28')
 assert.equal(result.events[1].venue,'Palace')
 assert.equal(original.events[0].date,'2027-02-18')
})
