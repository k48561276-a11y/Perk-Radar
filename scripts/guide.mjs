import { readFile, writeFile } from 'node:fs/promises'
import { offers, visible } from '../catalog.mjs'

const escape = (value) => value.replaceAll('|', '&#124;').replaceAll('\n', ' ')
const link = (label, url) => '[' + escape(label) + '](<' + url + '>)'
const rows = visible(offers).map((item) => {
  const deadline = item.expires ? item.expires.slice(0, 10) : '见活动页'
  return '| ' + [
    link(item.name[0], item.url),
    escape(item.benefit[0]),
    escape(item.rule[0]),
    deadline,
    link(item.reviewed, item.source),
  ].join(' | ') + ' |'
})
const output = [
  '# AI 福利速查 · Perk Radar',
  '',
  '点平台名进入官方页面，点核对日期查原文。截止日按北京时间列出。活动可能提前结束，领取前请核对地区、实名、续费和超额扣费规则。',
  '',
  '[下载免安装看板](Perk-Radar.zip) · [开启每小时监控](../README.md#quick-start) · [反馈失效信息](https://github.com/k48561276-a11y/Perk-Radar/issues/new?template=offer.yml)',
  '',
  '| 官方入口 | 可用权益 | 资格和费用 | 截止日期 | 核对日期 |',
  '| --- | --- | --- | --- | --- |',
  ...rows,
  '',
  '这份清单由维护者更新。免费模型的实时价格请到 [OpenRouter](https://openrouter.ai/collections/free-models) 核对。欢迎提交新的官方活动。',
  '',
].join('\n')
const file = new URL('../docs/offers.md', import.meta.url)
if (process.argv.includes('--check')) {
  if ((await readFile(file, 'utf8')).replaceAll('\r\n', '\n') !== output) {
    throw Error('Refresh docs/offers.md with node scripts/guide.mjs')
  }
} else {
  await writeFile(file, output)
}
