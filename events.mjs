import { soon, visible } from './catalog.mjs'
import { createHash } from 'node:crypto'

// Compare with the most recent version, so a rollback is a real change too.
function offerDigest({ name, benefit, type, expires, url, source, rule }) {
  const terms = [name, benefit, type, expires, url, source, rule]
  return createHash('sha256').update(JSON.stringify(terms)).digest('hex')
}

export function update(prev, feeds, offers, now = Date.now()) {
  const stamp = new Date(now).toISOString()
  const seen = new Set(prev.seen)
  const previous = new Map(Object.entries(prev.offerDigests ?? {}))
  // v1.0.0 recorded only id:review-date. Seed known rows without a burst on upgrade.
  if (!prev.offerDigests) {
    for (const key of seen) {
      const legacy = /^(.+):\d{4}-\d{2}-\d{2}$/.exec(key)
      if (legacy) {
        previous.set(legacy[1], null)
        seen.delete(key)
      }
    }
  }
  const digests = new Map()
  const notices = []
  const discovered = []
  function record(id, title, url, baseline = false) {
    if (seen.has(id)) return false
    seen.add(id)
    if (!baseline) notices.push({ id, title, url, at: stamp })
    return true
  }
  for (const item of visible(offers, now)) {
    const digest = offerDigest(item)
    const old = previous.get(item.id)
    digests.set(item.id, digest)
    if (prev.at && old !== null && digest !== old) {
      notices.push({
        id: 'offer:' + item.id + ':' + digest,
        title: '福利更新 · ' + item.name[0] + ' ' + item.benefit[0],
        url: item.url,
        at: stamp,
      })
    }
    if (soon(item, now, 2))
      record(
        'ends:' + item.id + ':' + item.expires,
        '48 小时内截止 · ' + item.name[0] + ' ' + item.benefit[0],
        item.url,
      )
  }
  for (const feed of feeds.filter((x) => x.ok)) {
    const previous = prev.feeds?.find((x) => x.url === feed.url)
    const baseline = !previous?.lastOK
    // A failed read retains the last successful list. An outage is not a delisting.
    const model = feed.kind === 'models'
    const listed = model && !baseline ? new Set(previous.items.map((x) => x.id)) : null
    for (const item of feed.items) {
      if (listed) {
        if (listed.has(item.id)) continue
        listed.add(item.id)
        if (seen.has(item.id)) {
          const title = '免费模型重新上架 · ' + item.name[0]
          notices.push({ id: item.id, title, url: item.url, at: stamp })
          continue
        }
      }
      const title = model
        ? '新增免费模型 · ' + item.name[0]
        : '公告待核实 · ' + feed.name + ' · ' + item.title
      if (record(item.id, title, item.url, baseline) && !baseline && !model)
        discovered.push({ ...item, at: stamp })
    }
  }
  return {
    at: stamp,
    feeds,
    seen: [...seen],
    offerDigests: Object.fromEntries(digests),
    notices,
    news: [...discovered, ...(prev.news || [])]
      .filter((x) => now - Date.parse(x.at) < 14 * 86400000)
      .slice(0, 60),
  }
}

export function snapshot(state, offers) {
  const models = state.feeds.flatMap((x) => x.kind === 'models' && x.ok ? x.items : [])
  return {
    at: state.at,
    items: [...offers, ...models],
    news: state.news,
    sources: state.feeds.map(({ items, ...rest }) => ({ ...rest, count: items.length })),
  }
}
