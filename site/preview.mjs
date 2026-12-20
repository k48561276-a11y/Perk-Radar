import { deadlineLabel } from '../catalog.mjs'

export const origin = 'https://perk-radar.k48561276.chatgpt.site'
const github = 'https://github.com/k48561276-a11y/Perk-Radar'

export function head(base = origin) {
  const name = 'AI 福利雷达 Perk Radar · 免费模型、API 额度和学生优惠'
  const description = '比较 ChatGPT、Gemini、Claude 等 AI 工具的免费额度和订阅优惠。按资格筛选，核对截止日期、付款要求和官方领取入口。'
  const app = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Perk Radar · AI 福利雷达',
    url: base + '/',
    description,
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Web',
    inLanguage: ['zh-CN', 'en'],
    isAccessibleForFree: true,
    sameAs: github,
    license: github + '/blob/main/LICENSE',
  }
  return [
    '<title>' + name + '</title>',
    '<link rel="canonical" href="' + base + '/">',
    '<meta name="description" content="' + description + '">',
    '<meta property="og:type" content="website">',
    '<meta property="og:url" content="' + base + '/">',
    '<meta property="og:title" content="' + name + '">',
    '<meta property="og:description" content="' + description + '">',
    '<meta property="og:image" content="https://raw.githubusercontent.com/k48561276-a11y/Perk-Radar/main/docs/dashboard.webp">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<script type="application/ld+json">' + JSON.stringify(app) + '</script>',
  ].join('')
}

const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')

// Serve the same catalog without JavaScript. Unreviewed feeds never supply markup.
export function initialPage(items) {
  const rows = items.map(x =>
    '<li><h2><a href="' + escape(x.url) + '">' + escape(x.name[0]) +
    '</a></h2><strong>' + escape(x.benefit[0]) + '</strong><p>' + escape(x.rule[0]) +
    (x.expires ? ' 截止（北京时间）' + escape(deadlineLabel(x.expires)) : '') +
    ' <a href="' + escape(x.source) + '">官方条款</a></p></li>'
  )
  return '<main class="wrap"><h1>Perk Radar · AI 福利雷达</h1><p>AI 免费模型、API 额度、学生优惠及订阅折扣。领取前请核对地区、资格与续费规则。</p>' +
    '<a href="' + github + '">GitHub 开源项目</a> · <a href="' + github +
    '/blob/main/docs/offers-en.md">Browse AI offers in English</a><ol>' + rows.join('') + '</ol></main>'
}
