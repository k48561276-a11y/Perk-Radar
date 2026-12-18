import { parseDocument, DomUtils as dom } from 'htmlparser2'

export const feeds = [
  ['OpenRouter', 'https://openrouter.ai/api/v1/models', 'models'],
  ['OpenAI', 'https://openai.com/news/rss.xml', 'rss'],
  ['Google Gemini', 'https://blog.google/products/gemini/rss/', 'rss'],
  ['GitHub Copilot', 'https://blog.github.com/changelog/feed/', 'rss'],
  ['Vercel', 'https://vercel.com/atom', 'rss'],
  ['Anthropic', 'https://www.anthropic.com/news', 'news'],
  ['Qoder', 'https://docs.qoder.com/llms.txt', 'docs'],
  ['Qwen Work', 'https://docs.qwenwork.cn/llms.txt', 'docs'],
].map(([name, url, kind]) => ({ name, url, kind }))

const key =
  /免费|限免|折扣|优惠|赠送|加赠|积分|会员|特惠|福利|试用|赠礼|\b(free|discounts?|promo(?:tion)?s?|grants?|credits?|trials?|giveaways?|off(?:er)?s?|coupons?)\b|% off/i
const strip = (s) => s.replace(/\s+/g, ' ').trim()
function official(link, base) {
  try {
    const url = new URL(link, base)
    const host = new URL(base).hostname.replace(/^www\./, '')
    if (
      url.protocol !== 'https:' ||
      url.username ||
      url.password ||
      url.port ||
      !(url.hostname === host || url.hostname.endsWith('.' + host))
    )
      return
    url.hash = ''
    for (const k of [...url.searchParams.keys()]) if (k.startsWith('utm_')) url.searchParams.delete(k)
    return url.href
  } catch {
    return
  }
}

export function freeModels(raw) {
  const { data } = JSON.parse(raw)
  if (!Array.isArray(data) || !data.length) throw Error('No catalog')
  const zero = (v) =>
    (typeof v === 'number' || typeof v === 'string') && String(v).trim() !== '' && Number(v) === 0
  const unique = new Map()
  for (const row of data) {
    const { id, name, pricing: p } = row || {}
    if (typeof id !== 'string' || id.length > 300 || !/^[\w.-]+(?:\/[\w.-]+)*:free$/.test(id)) continue
    if (id.includes('..') || !zero(p?.prompt) || !zero(p?.completion)) continue
    if (p.request != null && !zero(p.request)) continue
    if (!unique.has(id)) unique.set(id, { id, name: typeof name === 'string' ? strip(name) : id })
  }
  const result = [...unique.values()]
  if (!result.length) throw Error('No free variants found')
  return result.map(({ name, id }) => ({
    id: 'model:' + id,
    name: [name || id, name || id],
    url: 'https://openrouter.ai/' + id,
    source: feeds[0].url,
    type: 'free',
    benefit: ['免费模型 · 按平台限速', 'Free model · rate limits apply'],
    rule: [
      '登录 OpenRouter 选用 :free 版本，仅核对了文本输入输出价格。留意限流和附加功能费用。',
      'Use the :free variant. Text input and output checked. Rate limits and add-on charges may apply.',
    ],
  }))
}

export function headlines(feed, raw) {
  const results = new Map()
  let entries = 0
  function add(title, href) {
    if (!title || !href) return
    const url = official(href, feed.url)
    if (!url || url.length > 900) return
    entries++
    const label = strip(title).slice(0, 180)
    if (key.test(label))
      results.set(url, { id: 'post:' + url, title: label, url, publisher: feed.name })
  }
  if (feed.kind === 'docs') {
    for (const [, title, url] of raw.matchAll(/\[([^\]\n]+)\]\(([^\s)]+)\)/g)) add(title, url)
  } else if (feed.kind === 'news') {
    for (const a of dom.getElementsByTagName('a', parseDocument(raw))) {
      if (a.attribs.href?.startsWith('/news/')) add(dom.textContent(a), a.attribs.href)
    }
  } else {
    const xml = parseDocument(raw, { xmlMode: true })
    for (const node of dom.findAll((x) => ['item', 'entry'].includes(x.name), xml.children)) {
      const child = (name) => dom.getElementsByTagName(name, node, true, 1)[0]
      const link = child('link')
      if (child('title') && link)
        add(dom.textContent(child('title')), link.attribs.href || dom.textContent(link))
    }
  }
  if (!entries) throw Error('Unexpected feed structure')
  return [...results.values()]
}

async function download(url) {
  const response = await fetch(url, {
    headers: { 'user-agent': 'PerkRadar/1.0 (+https://github.com/k48561276-a11y/Perk-Radar)' },
    signal: AbortSignal.timeout(18000),
  })
  if (!response.ok) throw Error('HTTP ' + response.status)
  const data = []
  let size = 0
  for await (const chunk of response.body) {
    size += chunk.length
    if (size > 5_000_000) throw Error('Response too large')
    data.push(chunk)
  }
  return Buffer.concat(data).toString('utf8')
}

export async function readSource(feed, previous, load = download) {
  try {
    const raw = await load(feed.url)
    const items = feed.kind === 'models' ? freeModels(raw) : headlines(feed, raw)
    return { ...feed, items, lastOK: new Date().toISOString(), ok: true }
  } catch (error) {
    return {
      ...feed,
      items: previous?.items || [],
      lastOK: previous?.lastOK || null,
      ok: false,
      reason: String(error.message).slice(0, 100),
    }
  }
}
