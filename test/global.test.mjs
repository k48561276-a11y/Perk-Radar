import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers, visible } from '../catalog.mjs'
import {
  ranks,
  rank,
  historyFor,
  matchesRegion,
  timeLabel,
  equivalents,
  day,
  terms,
  detailURL,
} from '../discovery.mjs'
import { feed } from '../feed.mjs'
import { siteBase } from '../site/config.mjs'
import { strings, locales } from '../locale.mjs'
import worker from '../site/worker.mjs'
const now = Date.parse('2026-12-20T01:00:00Z')
const get = (id) => offers.find((x) => x.id === id)
const domain = 'https://perk-radar.k48561276.chatgpt.site'
test('all locale rows, offer IDs, sources and region restrictions are usable', () => {
  for (const [label, row] of Object.entries(strings)) {
    assert.equal(row.length, locales.length, label)
    assert.ok(
      row.every((x) => x.trim()),
      label,
    )
  }
  for (const x of offers) {
    assert.match(x.id, /^[a-z0-9-]+$/)
    assert.ok(Number.isFinite(Date.parse(terms(x).listed)))
    for (const url of [x.url, x.source]) assert.equal(new URL(url).username, '')
  }
  assert.ok(matchesRegion(get('codex'), 'CA'))
  assert.ok(!matchesRegion(get('gemini'), 'CA'))
  assert.ok(!matchesRegion(get('pixel11-pro'), 'CN'))
  assert.ok(!matchesRegion(get('chatgpt-free'), 'US'))
})
test('unknown reviews, future offers and expired entries never get claim links in the live list', () => {
  const fake = [{ pending: true }, { starts: '2027-01-01' }, { expires: '2026-12-19' }]
  assert.deepEqual(visible(fake, now), [])
  assert.equal(terms({ pending: true }).status, 'pending')
})
test('browser history has seven Beijing dates and never invents popularity', () => {
  assert.deepEqual(rank(offers, 'popular', now, {}), [])
  const rows = [['2026-12-13', 'oss'], ['2026-12-14', 'codex'], ['2026-12-20', 'oss'], null]
  const h = historyFor(rows, now, 'codex')
  assert.equal(h.counts.codex, 2)
  assert.equal(h.counts.oss, 1)
  assert.deepEqual(
    rank(offers, 'popular', now, h.counts).map((x) => x.id),
    ['codex', 'oss'],
  )
  assert.deepEqual(historyFor(h.entries, now + 7 * day).entries, [])
  assert.ok(historyFor(Array(2001).fill(rows[1]), now).entries.length === 2000)
})
test('daily, deadline, latest and audience rankings use their actual criteria', () => {
  assert.equal(ranks.length, 8)
  assert.ok(rank(offers, 'today', now).includes(get('grok-free')))
  assert.ok(!rank(offers, 'today', now).includes(get('oss')))
  assert.ok(rank(offers, 'api', now).includes(get('gemini-api')))
  assert.ok(!rank(offers, 'api', now).includes(get('gemini')))
  assert.ok(rank(offers, 'developer', now).includes(get('greptile-oss')))
  assert.ok(rank(offers, 'student', now).every((x) => x.type === 'student'))
  const ends = rank(offers, 'ending', now).map((x) => Date.parse(x.expires))
  assert.deepEqual(
    ends,
    [...ends].sort((a, b) => a - b),
  )
  const times = rank(offers, 'latest', now).map((x) => Date.parse(terms(x).listed))
  assert.deepEqual(
    times,
    [...times].sort((a, b) => b - a),
  )
})
test('detail links encode route IDs and retain the deployment path', () => {
  const root = siteBase('https://example.org/project')
  assert.equal(detailURL(get('codex'), 'en', root), root + 'en/offers/codex/')
  const id = 'model:one/A &b'
  assert.equal(new URL(detailURL({ id }, 'ja', root)).searchParams.get('offer'), id)
  for (const url of ['http://example.com', 'https://user@example.com', 'https://example.com/?key=no'])
    assert.throws(() => siteBase(url))
})
test('ECB conversions do not change native pricing or use stale quotes', () => {
  const x = get('codex')
  assert.match(equivalents(x, 'CNY', 'en', now)[0], /670\.3/)
  assert.deepEqual(equivalents(x, 'USD', 'en', now), [])
  assert.deepEqual(equivalents(x, 'CNY', 'en', now + 8 * day), [])
  assert.equal(equivalents(get('meoo-first-month'), 'EUR', 'en', now).length, 3)
  assert.match(timeLabel('2026-12-31T23:00:00Z', 'en', 'Asia/Shanghai'), /2027/)
})
test('RSS escapes URLs and only changes its key for material edits', () => {
  const row = { ...get('oss'), name: ['<one>', 'A & B'] }
  const text = (item) => feed({ items: [item] }, now)
  assert.match(text(row), /&lt;one&gt; · A &amp; B/)
  assert.equal(text(row), text({ ...row, reviewed: '2026-12-21' }))
  const id = (x) => text(x).match(/<guid[^>]*>(.*?)<\/guid>/)[1]
  assert.notEqual(id(row), id({ ...row, url: 'https://example.org/' }))
  assert.doesNotMatch(text({ ...row, expires: '2026-12-10' }), /<item>/)
})
test('aggregate events carry no offer ID and increment without NaN', async () => {
  let data
  const env = {
    BUCKET: {
      get: async () => data && { json: async () => JSON.parse(data), httpEtag: '"v"' },
      put: async (_, v) => {
        data = v
        return {}
      },
    },
  }
  const add = (name, headers = {}) =>
    worker.fetch(
      new Request(domain + '/metrics/' + name, {
        method: 'POST',
        headers: { origin: domain, 'sec-fetch-site': 'same-origin', ...headers },
      }),
      env,
    )
  for (const k of ['detail', 'share', 'return']) assert.equal((await add(k)).status, 204)
  await add('share', { dnt: '1' })
  assert.equal((await add('detail/oss')).status, 405)
  assert.deepEqual(Object.values(JSON.parse(data)), [{ view: 0, trial: 0, detail: 1, share: 1, return: 1 }])
})
test('deadline times follow the Los Angeles spring clock change', () => {
  const clock = (iso, zone) => {
    const times = timeLabel(iso, 'en', zone).match(/\d{2}\D\d{2}/g)
    return times.at(-1).replace(/\D/, ':')
  }
  const before = '2026-03-08T09:59:00Z'
  const after = '2026-03-08T10:00:00Z'
  for (let round = 0; round < 2; round++) {
    assert.equal(clock(before, 'America/Los_Angeles'), '01:59')
    assert.equal(clock(after, 'America/Los_Angeles'), '03:00')
    assert.equal(clock(before, 'UTC'), '09:59')
    assert.equal(clock(after, 'UTC'), '10:00')
  }
})
test('Qwen distinguishes monthly upgrades from the subscription check in both guides', () => {
  const offer = get('qwen-tuesday-dec29')
  assert.equal(offer.source, 'https://docs.qwenwork.cn/activity/tuesday-benefits')
  for (const rule of offer.rule) {
    assert.match(rule, /23:59:59/)
    assert.match(rule, /FAQ.*11:00/)
  }
})

test('Qwen Tuesday rounds do not overlap or stay listed until payout', () => {
  const january = get('qwen-tuesday-jan05')
  assert.equal(january.source, 'https://docs.qwenwork.cn/activity/tuesday-benefits')
  assert.equal(january.type, 'paid')
  const rounds = [get('qwen-tuesday-dec22'), get('qwen-tuesday-dec29'), january]
  const active = (date) => visible(rounds, Date.parse(date + '+08:00')).map((x) => x.id)
  assert.deepEqual(active('2026-12-21T23:59:58'), ['qwen-tuesday-dec22'])
  assert.deepEqual(active('2026-12-22T00:00:00'), ['qwen-tuesday-dec29'])
  assert.deepEqual(active('2026-12-28T23:59:58'), ['qwen-tuesday-dec29'])
  assert.deepEqual(active('2026-12-29T00:00:00'), ['qwen-tuesday-jan05'])
  assert.deepEqual(active('2027-01-04T23:59:58'), ['qwen-tuesday-jan05'])
  assert.deepEqual(active('2027-01-05T00:00:00'), [])
})
