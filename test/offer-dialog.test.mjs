import test from 'node:test'
import assert from 'node:assert/strict'
import { visible } from '../catalog.mjs'
import { resolveDialog } from '../offer-dialog.mjs'

const expires = '2026-12-22T23:59:59+08:00'
const offer = { id: 'demo', url: 'https://example.org/old', expires }
const selected = { id: offer.id }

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
