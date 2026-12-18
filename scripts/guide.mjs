import { readFile, writeFile } from 'node:fs/promises'
import { deadlineLabel, offers, visible } from '../catalog.mjs'

const escape = (value) => value.replaceAll('|', '&#124;').replaceAll('\n', ' ')
const link = (label, url) => '[' + escape(label) + '](<' + url + '>)'
const current = visible(offers)
const guides = [
  {
    file: 'offers.md',
    title: 'AI 福利速查 · Perk Radar',
    intro: '点平台名进入官方页面，点核对日期查原文。截止日按北京时间列出。活动可能提前结束，领取前请核对地区、实名、续费和超额扣费规则。',
    nav: '[English](offers-en.md) · [下载免安装看板](Perk-Radar.zip) · [开启每小时监控](../README.md#quick-start) · [反馈失效信息](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)',
    header: '| 官方入口 | 可用权益 | 资格和费用 | 截止日期 | 核对日期 |',
    unknown: '见活动页',
    footer: '这份清单由维护者更新。免费模型的实时价格请到 [OpenRouter](https://openrouter.ai/collections/free-models)、[Kilo](https://kilo.ai/docs/getting-started/using-kilo-for-free) 和 [Vercel](https://vercel.com/ai-gateway/models) 核对。欢迎提交新的官方活动。',
  },
  {
    file: 'offers-en.md',
    title: 'AI credits, free tiers and discounts · Perk Radar',
    intro: 'Select a provider to open its official page or a review date to check the source. Deadlines use Beijing time (UTC+8). Offers can end early. Check country restrictions, identity checks, renewals and overage charges before signing up.',
    nav: '[中文](offers.md) · [Download the offline demo](Perk-Radar.zip) · [Run hourly checks](english.md#run-the-hourly-tracker) · [Report a change](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)',
    header: '| Provider | Offer | Eligibility and costs | Deadline | Reviewed |',
    unknown: 'Check terms',
    footer: 'This list is maintained by hand. Check [OpenRouter](https://openrouter.ai/collections/free-models), [Kilo](https://kilo.ai/docs/getting-started/using-kilo-for-free) and [Vercel](https://vercel.com/ai-gateway/models) for current free models. [Tell us what was hard to find](https://github.com/k48561276-a11y/Perk-Radar/issues/1).',
  },
]

for (const [lang, guide] of guides.entries()) {
  const rows = current.map((item) => {
    const deadline = item.expires ? deadlineLabel(item.expires) : guide.unknown
    return '| ' + [
      link(item.name[lang], item.url),
      escape(item.benefit[lang]),
      escape(item.rule[lang]),
      deadline,
      link(item.reviewed, item.source),
    ].join(' | ') + ' |'
  })
  const output = [
    '# ' + guide.title, '', guide.intro, '', guide.nav, '',
    guide.header, '| --- | --- | --- | --- | --- |', ...rows, '', guide.footer, '',
  ].join('\n')
  const file = new URL('../docs/' + guide.file, import.meta.url)
  if (process.argv.includes('--check')) {
    if ((await readFile(file, 'utf8')).replaceAll('\r\n', '\n') !== output) {
      throw Error('Refresh docs/' + guide.file + ' with node scripts/guide.mjs')
    }
  } else {
    await writeFile(file, output)
  }
}
