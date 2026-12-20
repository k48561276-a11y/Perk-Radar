import test from 'node:test'
import assert from 'node:assert/strict'
import { visible } from '../catalog.mjs'
import { resolveDialog, dialogURL } from '../offer-dialog.mjs'

const expires = '2026-12-22T23:59:59+08:00'
const offer = { id: 'demo', url: 'https://example.org/old', expires }
const selected = { id: offer.id }

test('a shared link follows the current dialog without losing the query or fragment', () => {
  const shared = 'https://example.org/radar/en/?from=reader&offer=old&lang=en#check'
  const closed = dialogURL(shared, null)
  assert.equal(closed.href, 'https://example.org/radar/en/?from=reader&lang=en#check')
  const next = dialogURL(closed, { id: 'vendor/model:free+v2' })
  assert.equal(next.searchParams.get('offer'), 'vendor/model:free+v2')
  assert.equal(dialogURL(next, 'subscribe').href, closed.href)
  assert.equal(dialogURL(shared, selected).searchParams.get('offer'), 'demo')
})

test('changing language keeps the selection with a Pages subpath or a local query', () => {
  const site = 'https://example.org/radar/'
  const first = dialogURL(site + 'en/?from=reader&lang=en#check', selected, 'zh-TW', site)
  assert.equal(first.href, site + 'zh-tw/?from=reader&offer=demo#check')
  assert.equal(dialogURL(first, null, 'zh-CN', site).href, site + '?from=reader#check')
  const local = dialogURL('http://localhost:4173/?lang=en', selected, 'ja', site)
  assert.equal(local.href, 'http://localhost:4173/?lang=ja&offer=demo')
  assert.equal(dialogURL(local, null, 'de').href, 'http://localhost:4173/?lang=de')
})

test('an open dialog loses its claim link when its offer expires', () => {
  const end = Date.parse(expires)
  assert.equal(resolveDialog(selected, visible([offer], end - 1)), offer)
  assert.equal(resolveDialog(selected, visible([offer], end)), 'unavailable')
})

test('an open dialog uses a replacement URL and terms from the latest scan', () => {
  const next = { ...offer, url: 'https://example.org/new', rule: ['新版', 'Updated'] }
  assert.equal(resolveDialog(selected, [next]), next)
})

test('a delisted model cannot fall back to the old link or a different model', () => {
  assert.equal(resolveDialog(selected, []), 'unavailable')
  assert.equal(resolveDialog(selected, [{ ...offer, id: 'other' }]), 'unavailable')
})

test('other dialogs are independent of offer names and IDs', () => {
  for (const key of ['subscribe', 'privacy', null]) {
    assert.equal(resolveDialog(key, [{ id: key }]), key)
  }
  const item = { ...offer, id: 'subscribe' }
  assert.equal(resolveDialog({ id: item.id }, [item]), item)
})
