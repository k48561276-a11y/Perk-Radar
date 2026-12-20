import { createHash } from 'node:crypto'
import { visible } from './catalog.mjs'
import { homepage, detailURL, terms } from './discovery.mjs'

export const xml = (text) =>
  String(text)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

export function feed(data, now = Date.now(), root = homepage, events = []) {
  const rows = visible(data.items, now)
    .filter((x) => x.reviewed)
    .sort((a, b) => Date.parse(terms(b).listed) - Date.parse(terms(a).listed))
  const entries = rows.map((x) => {
    const link = detailURL(x, 'en', root)
    const title = x.name.join(' · ')
    const body = [...x.benefit, ...x.rule, x.starts && 'Start ' + x.starts, x.expires, x.source, x.url]
      .filter(Boolean)
      .join(' · ')
    const guid = createHash('sha256')
      .update(JSON.stringify([x.id, title, body, x.type]))
      .digest('hex')
    return { title, link, body, guid }
  })
  const recent = events.map((e) => ({ title: e.title, link: e.url, body: e.at, guid: e.id + '@' + e.at }))
  return (
    '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Perk Radar · AI 福利</title><link>' +
    xml(root) +
    '</link><description>Source-backed changes and alerts · 福利与提醒</description><ttl>60</ttl>\n' +
    [...recent, ...entries]
      .map(
        (x) =>
          '<item><title>' +
          xml(x.title) +
          '</title><link>' +
          xml(x.link) +
          '</link><description>' +
          xml(x.body) +
          '</description><guid isPermaLink="false">' +
          xml(x.guid) +
          '</guid></item>',
      )
      .join('\n') +
    '\n</channel></rss>\n'
  )
}
