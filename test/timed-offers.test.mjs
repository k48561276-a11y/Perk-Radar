import test from 'node:test'
import assert from 'node:assert/strict'
import * as catalog from '../catalog.mjs'
import { update } from '../events.mjs'

test('Arena Astra Direct closes at the announced Pacific cutoff', () => {
  const item = catalog.offers.find(x => x.id === 'arena-astra-direct')
  const end = Date.parse('2026-12-21T10:00:00-08:00')
  assert.ok(item)
  assert.equal(Date.parse(item.expires), end)
  assert.equal(catalog.visible([item], end - 1).length, 1)
  assert.equal(catalog.visible([item], end).length, 0)
  assert.equal(catalog.deadlineLabel(item.expires), '2026-12-22 02:00')
})

test('a GMT cutoff hides the offer at the exact minute, not the end of the day', () => {
  const item = catalog.offers.find(x => x.id === 'synthesia-holiday')
  const end = Date.parse('2026-12-21T10:00:00Z')
  assert.ok(item)
  assert.equal(Date.parse(item.expires), end)
  assert.equal(catalog.visible([item], end - 1).length, 1)
  assert.equal(catalog.visible([item], end).length, 0)
  const first = update({}, [], [item], end - 48 * 3600000 - 1)
  assert.equal(first.notices.length, 0)
  const due = update(first, [], [item], end - 48 * 3600000)
  assert.equal(due.notices.length, 1)
  assert.equal(update(due, [], [item], end - 1).notices.length, 0)
})

test('display deadlines in Beijing time, including the date after a Pacific cutoff', () => {
  assert.equal(catalog.deadlineLabel('2026-12-31T16:00:00-08:00'), '2027-01-01 08:00')
  assert.equal(catalog.deadlineLabel('2026-12-21T10:00:00Z'), '2026-12-21 18:00')
  assert.equal(catalog.deadlineLabel('2026-12-29T23:59:59+08:00'), '2026-12-29')
})

test('timed offers preserve the UTC day reset and the end of US Pacific billing', () => {
  const deadlines = new Map(catalog.offers.map(x => [x.id, x.expires]))
  assert.equal(Date.parse(deadlines.get('tokenwatt-qwen')), Date.parse('2027-01-06T00:00:00Z'))
  assert.equal(Date.parse(deadlines.get('copilot-adaptive')), Date.parse('2027-01-01T00:00:00-08:00'))
  assert.equal(deadlines.get('coderouter-trial'), null)
})

test('Pacific and Beijing deadlines use the correct local date and UTC offset', () => {
  const dates = [
    ['tokenplan-dec', '2026-12-31T12:00:00+08:00', '2026-12-31 12:00'],
    ['skydive-holiday', '2027-01-02T10:00:00-08:00', '2027-01-03 02:00'],
    ['vercel-holiday', '2027-01-03T23:59:00-08:00', '2027-01-04 15:59'],
    ['replit-holiday', '2026-12-31T23:59:00-08:00', '2027-01-01 15:59'],
    ['pixel11-pro', '2027-10-31T01:00:00-07:00', '2027-10-31 16:00'],
  ]
  for (const [id, cutoff, display] of dates) {
    const item = catalog.offers.find(x => x.id === id)
    const end = Date.parse(cutoff)
    assert.equal(catalog.deadlineLabel(item.expires), display, id)
    assert.deepEqual(catalog.visible([item], end - 1), [item], id)
    assert.deepEqual(catalog.visible([item], end), [], id)
  }
})

test('the end of a daily challenge does not expire separate sign-up rewards', () => {
  const rewards = catalog.offers.filter(x => x.id.startsWith('raccoon-'))
  const after = Date.parse('2027-01-11T00:00:00+08:00')
  assert.equal(catalog.visible(rewards, after - 2000).length, 2)
  assert.deepEqual(catalog.visible(rewards, after).map(x => x.id), ['raccoon-new'])
})

test('ADP document pricing, bundle and recurring allowance expire independently', () => {
  const adp = catalog.offers.filter(x => x.id.startsWith('adp-'))
  const ids = date => catalog.visible(adp, Date.parse(date + 'T12:00:00+08:00')).map(x => x.id).sort()
  assert.deepEqual(ids('2026-12-25'), ['adp-bundle', 'adp-docs', 'adp-monthly'])
  assert.deepEqual(ids('2026-12-26'), ['adp-bundle', 'adp-monthly'])
  assert.deepEqual(ids('2027-01-01'), ['adp-monthly'])
})
