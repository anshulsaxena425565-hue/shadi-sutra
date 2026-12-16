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
