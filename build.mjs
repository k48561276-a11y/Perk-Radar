import { build } from 'vite'
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { loadState } from './scan.mjs'
import { snapshot } from './events.mjs'
import { offers } from './catalog.mjs'

const state = await loadState()
const data = snapshot(state.at ? state : { feeds: [], news: [], at: null }, offers)
const demo = process.argv.includes('--demo')
const output = demo ? 'dist/demo' : 'dist/index'
if (demo) {
  // The public snapshot excludes unreviewed leads and diagnostic details.
  data.news = []
  data.sources = data.sources.map(({ name, url, ok, lastOK, count }) => ({
    name, url, ok, lastOK, count,
  }))
}
const result = await build({
  define: { 'process.env.NODE_ENV': '"production"', __PUBLIC_DEMO__: JSON.stringify(demo) },
  build: {
    lib: { entry: 'ui.jsx', formats: ['iife'], name: 'PerkRadar' },
    write: false,
    minify: true,
  },
})
const chunk = [result]
  .flat()
  .flatMap((x) => x.output)
  .find((x) => x.type === 'chunk')
const notices = await Promise.all(
  ['react', 'react-dom', 'lucide-react', 'scheduler'].map(
    async (name) => name + '\n' + (await readFile('node_modules/' + name + '/LICENSE', 'utf8')),
  ),
)
const html =
  '<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8">' +
  '<!-- ' +
  notices.join('\n').replaceAll('--', '- -') +
  ' -->' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  '<meta name="description" content="查找 AI 免费模型、API 额度、学生优惠和订阅折扣，先看资格和费用，再去官方页面。Explore AI credits, free models and discounts.">' +
  '<title>Perk Radar · AI 福利雷达</title><link rel="icon" href="data:,">' +
  '<style>' +
  (await readFile('ui.css', 'utf8')) +
  '</style></head><body><div id="root"></div>' +
  '<script id="seed" type="application/json">' +
  JSON.stringify(data).replaceAll('<', '\\u003c') +
  '</script>' +
  '<script>' +
  chunk.code.replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>'
await mkdir('dist', { recursive: true })
await writeFile(output + '.tmp', html)
await rename(output + '.tmp', output + '.html')
