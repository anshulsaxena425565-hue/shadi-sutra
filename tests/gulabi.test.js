import test from 'node:test'
import assert from 'node:assert/strict'
import {calendar,address} from '../src/gulabi/calendar.js'
test('Gulabi Mahal saves the chosen all-day wedding across year boundaries',()=>{
  const links=calendar('2027-12-31','R & S','Palace, Jaipur')
  const fields=new URL(links.google).searchParams
  assert.equal(fields.get('dates'),'20271231/20280101')
  assert.equal(fields.get('text'),'R & S')
  assert.equal(fields.get('location'),'Palace, Jaipur')
  assert.ok(decodeURIComponent(links.ics).includes('DTEND;VALUE=DATE:20280101'))
  assert.equal(calendar('','',''),null)
})
test('venue and city only appear once in maps and calendar',()=>{
  assert.equal(address('The Raj Palace, Jaipur','Jaipur, Rajasthan'),'The Raj Palace, Jaipur, Rajasthan')
})
