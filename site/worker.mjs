// The packaging script embeds the self-contained public demo after this module.
const domain = 'https://perk-radar.k48561276.chatgpt.site'
const indexKey = 'aaad538d2564cd86d4f36c7bb58ceade'
const text = (body, type = 'text/plain', status = 200) =>
  new Response(body, {
    status,
    headers: {
      'content-type': type + '; charset=utf-8',
      'cache-control': type === 'application/json' ? 'no-store' : 'public, max-age=300',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      ...(type === 'application/json' ? { 'x-robots-tag': 'noindex' } : {}),
    },
  })

const key = 'daily-totals-v1.json'
const day = (now) => new Date(now + 8 * 3600000).toISOString().slice(0, 10)
async function totals(bucket, now) {
  const before = await bucket.get(key)
  const daily = before ? await before.json() : {}
  for (const date of Object.keys(daily)) if (date < day(now - 30 * 86400000)) delete daily[date]
  return { before, daily }
}

// Conditional writes prevent lost increments when two requests arrive together.
async function increment(bucket, kind) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const now = Date.now()
    const { before, daily } = await totals(bucket, now)
    const counts = (daily[day(now)] ??= { view: 0, trial: 0 })
    counts[kind] = (counts[kind] || 0) + 1
    const onlyIf = new Headers(before ? { 'If-Match': before.httpEtag } : { 'If-None-Match': '*' })
    const result = await bucket.put(key, JSON.stringify(daily), { onlyIf })
    if (result) return new Response(null, { status: 204 })
  }
  return text('Busy', 'text/plain', 503)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    const path = url.pathname
    if (
      request.method === 'POST' &&
      ['/metrics/view', '/metrics/trial', '/metrics/share', '/metrics/detail', '/metrics/return'].includes(
        path,
      )
    ) {
      if (
        request.headers.get('origin') !== domain ||
        request.body ||
        request.headers.get('sec-fetch-site') !== 'same-origin'
      )
        return new Response(null, { status: 403 })
      if (request.headers.get('dnt') === '1' || request.headers.get('sec-gpc') === '1') {
        return new Response(null, { status: 204 })
      }
      try {
        return await increment(env.BUCKET, path.split('/')[2])
      } catch {
        return new Response(null, { status: 503 })
      }
    }
    if (!['GET', 'HEAD'].includes(request.method)) return new Response(null, { status: 405 })
    if (path === '/') return text(request.method === 'HEAD' ? null : html, 'text/html')
    if (path === '/robots.txt') return text('User-agent: *\nAllow: /\nSitemap: ' + domain + '/sitemap.xml\n')
    if (path === '/sitemap.xml')
      return text(
        '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
          domain +
          '/</loc></url></urlset>',
        'application/xml',
      )
    if (path === '/' + indexKey + '.txt') return text(indexKey)
    if (path === '/stats.json') {
      try {
        const { daily } = await totals(env.BUCKET, Date.now())
        return text(
          JSON.stringify(
            {
              timezone: 'Asia/Shanghai',
              units: {
                detail: 'Opt-in offer opens',
                share: 'Completed share-sheet or clipboard actions',
                return: 'Opt-in browsers with a previous visit on one of the last seven Beijing dates',
                view: 'Visible tab sessions',
                trial: 'Interactions, deduplicated locally for 14 days per browser',
              },
              daily,
            },
            null,
            2,
          ),
          'application/json',
        )
      } catch {
        return text('{"error":"Counts temporarily unavailable"}', 'application/json', 503)
      }
    }
    return text('Not found', 'text/plain', 404)
  },
}
