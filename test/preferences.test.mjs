import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readPreference } from '../preferences.mjs'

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
  for (const text of ['3', 'null', '"1"', 'true', '-1', '{}', 'bad', '0']) {
    assert.equal(readPreference('lang', fake({ 'perks.v1.lang': text })), 0)
  }
  assert.equal(readPreference('lang', fake({ 'perks.v1.lang': '1' })), 1)
})
