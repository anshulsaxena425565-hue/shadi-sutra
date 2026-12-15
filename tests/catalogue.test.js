import test from 'node:test'
import assert from 'node:assert/strict'
import { filterDesigns } from '../src/lib/filterDesigns.js'

const designs = [
  { name:'Blush', religion:'Hindu', style:'Royal', tags:['Classic'], palette:'Gold', price:10 },
  { name:'Rose', religion:'Sikh', style:'Floral', price:5 }
]
const search = (query='', category='All templates', style='All styles', sort='Featured') =>
  filterDesigns(designs, category, style, query, sort).map(t => t.name)

test('matches words across fields, ignoring case and extra spaces', () => {
  assert.deepEqual(search('  GOLD  royal classic Hindu blU '), ['Blush'])
  assert.deepEqual(search('   '), ['Blush','Rose'])
})
test('combines filters and handles empty results', () => {
  assert.deepEqual(search('', 'Sikh', 'Royal'), [])
  assert.deepEqual(search('', 'Sikh', 'Floral'), ['Rose'])
})
test('price sorting preserves featured order', () => {
  assert.deepEqual(search('', undefined, undefined, 'Price: low to high'), ['Rose','Blush'])
  assert.deepEqual(search('', undefined, undefined, 'Price: high to low'), ['Blush','Rose'])
  assert.deepEqual(search(), ['Blush','Rose'])
})
