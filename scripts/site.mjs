import { mkdir, readFile, writeFile, copyFile, rename } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { offers, visible, deadlineLabel } from '../catalog.mjs'
import { terms, repo, detailURL, rank } from '../discovery.mjs'
import { tr, locales, languages, original } from '../locale.mjs'
import { feed, xml as esc } from '../feed.mjs'
import { siteBase } from '../site/config.mjs'

const base = siteBase()
const root = 'dist/public'
// Archive previous build output outside the publish root, including expired routes.
try {
  await rename(root, 'dist/previous-' + Date.now())
} catch (e) {
  if (e.code !== 'ENOENT') throw e
}
const now = Date.now()
const records = visible(offers, now)
const pages = []
const read = (path) => readFile(path, 'utf8')
const write = async (path, body) => {
  const dir = path.split('/').slice(0, -1).join('/')
  await mkdir(join(root, dir), { recursive: true })
  await writeFile(join(root, path), body)
}
const langDir = (l) => (l === 0 ? '' : locales[l].toLowerCase() + '/')
const href = (l, x) => (x ? detailURL(x, locales[l], base) : base + langDir(l))
const langs = (x) => (x ? [0, 1] : locales.map((_, i) => i))
const summary = [
  'AI 福利雷达 · 免费 API 额度、学生优惠和订阅折扣',
  'Free AI tools, API credits and student discounts',
  'AI 福利雷達 · 免費 API 額度、學生優惠與訂閱折扣',
  '無料AIツール・API無料枠・学生向け割引',
  '무료 AI 도구, API 크레딧 및 학생 할인',
  'Outils IA gratuits, crédits API et tarifs étudiants',
  'Herramientas de IA gratis, créditos API y descuentos para estudiantes',
  'Kostenlose KI-Tools, API-Guthaben und Rabatte für Studierende',
]
const palette = `*{box-sizing:border-box}body{margin:0;background:#f2f6f9;color:#102424;font:17px/1.6 system-ui,sans-serif}main{width:min(94%,810px);margin:32px auto}nav,footer,.links{display:flex;align-items:center;gap:18px;flex-wrap:wrap}nav{margin-bottom:24px}nav a:first-child{margin-right:auto;color:#142723;font-size:23px;font-weight:800;letter-spacing:-.8px}a{color:#006a58;text-decoration:none;font-weight:600}a:hover{text-decoration:underline}article{border:1px solid #cfe0dd;border-radius:20px;overflow:hidden;background:#fff}header{padding:clamp(20px,4vw,40px);background:linear-gradient(120deg,#ebfff6,#98f3d7)}h1{font-size:clamp(28px,5vw,42px);line-height:1.2;margin:0 0 16px;overflow-wrap:anywhere}strong{font-size:21px}section{padding:clamp(18px,4vw,38px)}p{margin:0 0 24px}dl{display:grid;grid-template-columns:1fr 1fr;gap:16px;margin:0 0 22px}dt{font-size:14px;color:#45615c}dd{margin:0}footer{margin:24px 0;font-size:14px}.go{color:#fff;background:#007661;padding:11px 18px;border-radius:10px}a[hidden]{display:none}img{vertical-align:middle;margin-right:8px}`
function metadata(l, title, description, x) {
  const url = href(l, x),
    lang = locales[l]
  const alternates = [...langs(x).map((i) => [locales[i], href(i, x)]), ['x-default', href(1, x)]]
  const json = {
    '@context': 'https://schema.org',
    '@type': x ? 'WebPage' : 'WebApplication',
    name: title,
    url,
    description,
    inLanguage: lang,
    isAccessibleForFree: true,
    ...(x
      ? { citation: x.source, dateModified: x.reviewed, about: { '@type': 'Thing', name: x.name[l] } }
      : {
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          license: repo + '/blob/main/LICENSE',
          sameAs: repo,
        }),
  }
  return (
    '<title>' +
    esc(title) +
    '</title><meta name="description" content="' +
    esc(description) +
    '">' +
    '<link rel="canonical" href="' +
    url +
    '">' +
    alternates
      .map(([code, path]) => '<link rel="alternate" hreflang="' + code + '" href="' + path + '">')
      .join('') +
    '<link rel="alternate" type="application/rss+xml" title="Perk Radar" href="' +
    base +
    'feed.xml">' +
    '<link rel="icon" href="' +
    base +
    'logo.svg">' +
    Object.entries({
      type: 'website',
      title,
      description,
      url,
      image: base + 'cover.png',
      site_name: 'Perk Radar',
    })
      .map(([k, v]) => '<meta property="og:' + k + '" content="' + esc(v) + '">')
      .join('') +
    '<meta name="twitter:card" content="summary_large_image">' +
    '<script type="application/ld+json">' +
    JSON.stringify(json).replaceAll('<', '\\u003c') +
    '</script>'
  )
}
const begin = (l, meta) =>
  '<!doctype html><html lang="' +
  locales[l] +
  '"' +
  (l ? ' data-locale="' + locales[l] + '"' : '') +
  '><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
  meta
const anchor = (url, text, cls = '') => '<a class="' + cls + '" href="' + esc(url) + '">' + esc(text) + '</a>'
async function publish(l, html, x) {
  const url = href(l, x)
  pages.push(
    '<url><loc>' +
      esc(url) +
      '</loc><lastmod>' +
      (x
        ? x.reviewed
        : records
            .map((r) => r.reviewed)
            .sort()
            .at(-1)) +
      '</lastmod></url>',
  )
  await write(url.slice(base.length) + 'index.html', html)
}
function renderOffer(x, l) {
  const t = (key) => tr(l, key),
    info = terms(x)
  const title = x.name[l] + ' · ' + x.benefit[l] + ' | Perk Radar'
  const pairs = [
    [t('condition'), t(x.type)],
    [t('reviewed'), x.reviewed],
    [t('end'), x.expires ? deadlineLabel(x.expires) + ' UTC+8' : t('unknown')],
    [
      t('market'),
      info.regions.join(' · ') || (info.excluded.length ? '✕ ' + info.excluded.join(', ') : t('unknown')),
    ],
    [t('age'), info.age ? t('adult') : t('unknown')],
    [t('renew'), info.renewal ? t('auto') : t('unknown')],
    [t('start'), info.starts || t('unknown')],
  ]
  const back = '../../',
    other = l ? '../../../offers/' : '../../en/offers/'
  return (
    begin(l, metadata(l, title, (x.benefit[l] + ' · ' + x.rule[l]).slice(0, 200), x)) +
    '<style>' +
    palette +
    '</style></head><body><main><nav><a href="' +
    back +
    '"><img width="32" height="32" src="' +
    (l ? '../../../' : '../../') +
    'logo.svg" alt="">Perk Radar</a>' +
    anchor(other + x.id + '/', languages[1 - l]) +
    '</nav><article><header><h1>' +
    esc(x.name[l]) +
    '</h1><strong>' +
    esc(x.benefit[l]) +
    '</strong></header><section><p>' +
    esc(x.rule[l]) +
    '</p><dl>' +
    pairs.map(([k, v]) => '<div><dt>' + esc(k) + '</dt><dd>' + esc(v) + '</dd></div>').join('') +
    '</dl><p>' +
    t('dates') +
    (x.expires ? ' · ' + esc(deadlineLabel(x.expires)) + ' UTC+8' : '') +
    '</p><div class="links">' +
    anchor(x.url, t('official'), 'go') +
    anchor(x.source, t('source')) +
    anchor(back + '?offer=' + x.id + '&lang=' + locales[l], t('save') + ' / ' + t('share')) +
    '</div></section></article><footer>' +
    anchor(repo + '/issues/new?template=offer.yml&provider=' + encodeURIComponent(x.name[l]), t('report')) +
    anchor(repo, 'GitHub') +
    anchor(back, t('nav')) +
    '</footer></main>' +
    (x.expires
      ? '<script>const link=document.querySelector(".go");function expire(){if(Date.now()>=' +
        Date.parse(x.expires) +
        '){link.removeAttribute("href");link.textContent=' +
        JSON.stringify(t('dead')) +
        '}}expire();setInterval(expire,1000);document.addEventListener("visibilitychange",expire)</script>'
      : '') +
    '</body></html>'
  )
}
const bundle = await read('dist/pages.html')
const seed = bundle.match(/<script id="seed" type="application\/json">([\s\S]*?)<\/script>/)[1]
const js = bundle.split('</script><script>').at(-1).split('</script></body>')[0]
const css = bundle.match(/<style>([\s\S]*?)<\/style>/)[1]
const notices = bundle.match(/<!--[\s\S]*?-->/)[0]
const fingerprint = (text) => createHash('sha256').update(text).digest('hex').slice(0, 12)
const script = 'app-' + fingerprint(js) + '.js',
  style = 'app-' + fingerprint(css) + '.css'
if (!js || js.length < 100000 || !notices.includes('Kazuhiko')) throw Error('Incomplete bundle')
await write(script, js)
await write(style, css)
for (const [l, locale] of locales.entries()) {
  const i = original(l),
    t = (key) => tr(l, key),
    prefix = l ? '../' : './'
  const meta = metadata(l, summary[l] + ' | Perk Radar', t('intro') + ' ' + t('dates'))
  const nojs =
    '<main class="wrap"><h1>' +
    esc(summary[l]) +
    '</h1><p>' +
    t('intro') +
    ' ' +
    t('dates') +
    (l > 1 ? ' ' + t('fallback') : '') +
    '</p>' +
    locales.map((_, n) => anchor(prefix + langDir(n), languages[n])).join(' · ') +
    '<p>' +
    anchor(repo, 'GitHub') +
    ' · ' +
    anchor(prefix + 'feed.xml', 'RSS') +
    '</p><ol>' +
    records
      .map(
        (x) =>
          '<li lang="' +
          locales[i] +
          '"><h2>' +
          anchor(prefix + langDir(i) + 'offers/' + x.id + '/', x.name[i]) +
          '</h2><strong>' +
          esc(x.benefit[i]) +
          '</strong><p>' +
          esc(x.rule[i]) +
          (x.expires ? ' · ' + deadlineLabel(x.expires) + ' UTC+8' : '') +
          '</p></li>',
      )
      .join('') +
    '</ol></main>'
  await publish(
    l,
    begin(l, meta) +
      notices +
      '<link rel="stylesheet" href="' +
      prefix +
      style +
      '">' +
      '<script defer src="' +
      prefix +
      script +
      '"></script></head><body><div id="root">' +
      nojs +
      '</div><script id="seed" type="application/json">' +
      seed +
      '</script></body></html>',
  )
}
for (const x of records) {
  if (!/^[a-z0-9-]+$/.test(x.id) || ![x.source, x.url].every((u) => new URL(u).protocol === 'https:'))
    throw Error('Invalid route')
  for (const l of [0, 1]) await publish(l, renderOffer(x, l), x)
}
await write(
  'sitemap.xml',
  '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.join('\n') +
    '\n</urlset>\n',
)
await write('robots.txt', 'User-agent: *\nAllow: /\nSitemap: ' + base + 'sitemap.xml\n')
await write('feed.xml', feed({ items: records }, now, base))
await write(
  'catalog.json',
  JSON.stringify({
    schema: 1,
    asOf: new Date(now).toISOString(),
    items: records.map((x) => ({
      ...x,
      ...terms(x),
      detail: detailURL(x, 'en', base),
    })),
  }) + '\n',
)
await write(
  'daily.json',
  JSON.stringify({
    asOf: new Date(now).toISOString(),
    timezone: 'Asia/Shanghai',
    entries: rank(records, 'today', now).map((x) => x.id),
  }) + '\n',
)
for (const path of [
  'logo.svg',
  'cover.png',
  'Perk-Radar.zip',
  'SHA256SUMS.txt',
  'offers.md',
  'offers-en.md',
  'llms.txt',
  '.nojekyll',
])
  await copyFile('docs/' + path, join(root, path))
await write(
  'llms.txt',
  (await read('docs/llms.txt')).replaceAll('https://k48561276-a11y.github.io/Perk-Radar/', base),
)
console.log(pages.length, 'linked pages for', records.length, 'reviewed offers', script, style)
