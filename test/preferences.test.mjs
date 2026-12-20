import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readPreference, watchPreference, changeBookmark } from '../preferences.mjs'

const fake = (values) => ({ getItem: (key) => values[key] ?? null })

test('invalid bookmark data cannot replace the saved ID array', () => {
  for (const text of [null, 'null', 'false', '{}', '3', '"workers-ai"', '{']) {
    assert.deepEqual(readPreference('saved', fake({ 'perks.v1.saved': text })), [])
  }
  assert.deepEqual(readPreference('saved', { getItem() { throw Error('disabled') } }), [])
})

test('keep unique bookmark IDs in order, even when a source is offline', () => {
  const saved = ['model:offline/a:free', false, 'workers-ai', null, '', 'workers-ai', {}, 7, '  ']
  const existing = fake({ 'perks.v1.saved': JSON.stringify(saved) })
  assert.deepEqual(readPreference('saved', existing), ['model:offline/a:free', 'workers-ai'])
})

test('only supported language indices can be restored', () => {
  for (const text of ['8', 'null', '"1"', 'true', '-1', '{}', 'bad', '0']) {
    assert.equal(readPreference('lang', fake({ 'perks.v1.lang': text })), 0)
  }
  for (let i=0;i<8;i++) assert.equal(readPreference('lang', fake({ 'perks.v1.lang': String(i) })),i)
})

function tab(values) {
  const win = new EventTarget()
  win.localStorage = fake(values)
  win.change = (key, storageArea = win.localStorage) => {
    win.dispatchEvent(Object.assign(new Event('storage'), { key, storageArea }))
  }
  return win
}

test('bookmark edits merge with other tabs and apply the requested state only once', () => {
  const store = fake({ 'perks.v1.saved': '["a","b"]' })
  assert.deepEqual(changeBookmark('c', true, [], store), ['a', 'b', 'c'])
  assert.deepEqual(changeBookmark('a', true, [], store), ['a', 'b'])
  assert.deepEqual(changeBookmark('a', false, ['a'], store), ['b'])
  const blocked = { getItem() { throw Error('private') } }
  assert.deepEqual(changeBookmark('b', true, ['a'], blocked), ['a', 'b'])
})

test('other tabs refresh from current bookmarks without echoing writes or crossing storage areas', () => {
  const values = { 'perks.v1.saved': '["a"]' }
  const win = tab(values)
  const writes = []
  win.localStorage.setItem = (...args) => writes.push(args)
  const seen = []
  const stop = watchPreference('saved', (value) => seen.push(value), win)
  values['perks.v1.saved'] = '["a","b","a",false]'
  win.change('perks.v1.lang')
  win.change('perks.v1.saved', fake({}))
  win.change('perks.v1.saved')
  delete values['perks.v1.saved']
  win.change(null)
  stop()
  win.change('perks.v1.saved')
  assert.deepEqual(seen, [['a'], ['a', 'b'], []])
  assert.deepEqual(writes, [])
})

test('language follows changes and removals and blocked storage needs no listener', () => {
  const values = {}
  const win = tab(values)
  const seen = []
  const stop = watchPreference('lang', (value) => seen.push(value), win)
  values['perks.v1.lang'] = '1'
  win.change('perks.v1.lang')
  delete values['perks.v1.lang']
  win.change('perks.v1.lang')
  stop()
  assert.deepEqual(seen, [0, 1, 0])
  assert.equal(watchPreference('saved', assert.fail, {
    get localStorage() { throw Error('disabled') },
  }), undefined)
})
