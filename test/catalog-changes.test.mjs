import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers } from '../catalog.mjs'
import { update } from '../events.mjs'

const at = Date.parse('2026-12-18T08:00:00Z')
const items = offers.slice(0, 18).map(x => ({ ...x, expires: null }))
const baseline = update({}, [], items, at)

test('each offer carries its own calendar date, independent of the scan time', () => {
  for (const { id, reviewed } of offers) {
    assert.match(reviewed, /^\d{4}-\d{2}-\d{2}$/, id)
    assert.equal(new Date(reviewed).toISOString().slice(0, 10), reviewed, id)
  }
})

test('a partial recheck only alerts for a real change in the same batch', () => {
  const next = items.map((item, i) => i % 2 ? item : { ...item, reviewed: '2026-12-19' })
  next[2] = { ...next[2], benefit: ['新额度', 'New allowance'] }
  const result = update(baseline, [], next, at + 86400000)
  assert.deepEqual(result.notices.map(x => x.url), [next[2].url])
  assert.deepEqual(update(result, [], next, at + 86400001).notices, [])
})

test('offers sharing a deadline each receive one reminder even after reordering', () => {
  const expires = new Date(at + 3 * 86400000).toISOString()
  const pair = items.slice(0, 2).map(item => ({ ...item, expires }))
  const dayBefore = at + 2 * 86400000
  const original = update({}, [], pair, at)
  const reminders = update(original, [], pair, dayBefore)
  assert.deepEqual(reminders.notices.map(n => n.url), pair.map(item => item.url))
  assert.deepEqual(update(reminders, [], [...pair].reverse(), dayBefore + 1).notices, [])
})

test('a paid promotion and a free allowance can share a provider and claim URL', () => {
  const free = { ...items[0], id: 'daily', type: 'quota' }
  const paid = { ...free, id: 'night', type: 'paid', benefit: ['夜间折扣', 'Night discount'] }
  const original = update({}, [], [free], at)
  const active = update(original, [], [paid, free], at + 1)
  assert.equal(active.notices.length, 1)
  assert.match(active.notices[0].title, /夜间折扣/)
  assert.deepEqual(update(active, [], [free, paid], at + 2).notices, [])
})

test('a new trial announces the claim page once without inventing a shared expiry', () => {
  const trial = {
    ...items[0], id: 'desktop-trial', type: 'new', expires: null,
    url: 'https://example.org/install', source: 'https://example.org/terms',
    benefit: ['领取后免费 5 天', '5 free days after activation'],
  }
  const expanded = [...items, trial]
  const added = update(baseline, [], expanded, at + 1)
  assert.deepEqual(added.notices.map(x => x.url), [trial.url])
  const later = update(added, [], expanded, at + 5 * 86400000)
  assert.deepEqual(later.notices, [])
  assert.ok(later.offerDigests[trial.id])
})

test('rechecking 18 unchanged offers is silent', () => {
  const reviewed = items.map(x => ({ ...x, reviewed: '2026-12-19' }))
  assert.equal(update(baseline, [], reviewed, at + 1000).notices.length, 0)
})

test('editing one benefit without bumping the date sends one notice, once', () => {
  const next = items.map((x, i) => i === 4 ? { ...x, benefit: ['新额度', 'New quota'] } : x)
  const result = update(baseline, [], next, at + 1)
  assert.equal(result.notices.length, 1)
  assert.equal(result.notices[0].url, items[4].url)
  assert.match(result.notices[0].title, /新额度/)
  assert.equal(update(result, [], next, at + 2).notices.length, 0)
  assert.equal(update(result, [], items, at + 3).notices.length, 1)
})

test('rules, English text, claim links and deadlines are material changes', () => {
  const original = items[0]
  for (const patch of [
    { rule: ['凭学生证', 'Students only'] }, { name: [original.name[0], 'Renamed'] },
    { url: 'https://example.org/claim' }, { source: 'https://example.org/policy' },
    { expires: '2027-03-15T00:00:00Z' }, { type: 'paid' },
  ]) {
    assert.equal(update(baseline, [], [{ ...original, ...patch }], at + 5).notices.length, 1)
  }
})

test('legacy keys migrate silently and a genuinely new offer still alerts', () => {
  const legacy = { at: new Date(at).toISOString(), seen: items.map(x => x.id + ':2026-12-15') }
  const next = [...items, { ...items[0], id: 'qwen-extra', url: 'https://example.org/new' }]
  const migrated = update(legacy, [], next, at + 1)
  assert.deepEqual(migrated.notices.map(x => x.url), ['https://example.org/new'])
  assert.equal(update(migrated, [], next, at + 2).notices.length, 0)
})

test('a new offer or edit first seen within 48 hours carries both reasons in one alert', () => {
  const expires = new Date(at + 48 * 3600000).toISOString()
  const next = { ...items[0], expires }
  for (const prior of [update({}, [], [], at - 1), baseline]) {
    const first = update(prior, [], [next], at)
    assert.equal(first.notices.length, 1)
    assert.match(first.notices[0].title, /福利更新/)
    assert.match(first.notices[0].title, /48 小时内截止/)
    assert.equal(first.notices[0].url, next.url)
    assert.deepEqual(update(first, [], [next], at + 1000).notices, [])

    const edited = { ...next, rule: ['仅限新用户', 'New users only'] }
    const changed = update(first, [], [edited], at + 2000)
    assert.equal(changed.notices.length, 1)
    assert.doesNotMatch(changed.notices[0].title, /48 小时内截止/)
  }
})

test('a rescheduled deadline can trigger a fresh reminder without duplicating the edit', () => {
  const offer = { ...items[0], expires: new Date(at + 3600000).toISOString() }
  const first = update({}, [], [offer], at)
  const extended = { ...offer, expires: new Date(at + 2 * 3600000).toISOString() }
  const moved = update(first, [], [extended], at + 1)
  assert.equal(moved.notices.length, 1)
  assert.match(moved.notices[0].title, /48 小时内截止/)
  assert.deepEqual(update(moved, [], [extended], at + 2).notices, [])
})

test('expiry reminders remain independent of content changes and rechecks', () => {
  const one = { ...items[0], expires: new Date(at + 47 * 3600000).toISOString() }
  const first = update({}, [], [one], at)
  assert.equal(first.notices.length, 1)
  const edit = update(first, [], [{ ...one, type: 'quota' }], at + 1)
  assert.equal(edit.notices.length, 1)
  assert.match(edit.notices[0].title, /福利更新/)
  assert.equal(update(edit, [], [one], at + 48 * 3600000).notices.length, 0)
})
