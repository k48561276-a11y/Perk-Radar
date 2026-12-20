import { siteBase } from './site/config.mjs'
import { build } from 'vite'
import { mkdir, readFile, writeFile, rename } from 'node:fs/promises'
import { loadState } from './scan.mjs'
import { snapshot } from './events.mjs'
import { offers, visible } from './catalog.mjs'
import { head, initialPage } from './site/preview.mjs'

const state = await loadState()
const data = snapshot(state.at ? state : { feeds: [], news: [], at: null }, offers)
const pages = process.argv.includes('--pages')
const demo = pages || process.argv.includes('--demo')
const output = pages ? 'dist/pages' : demo ? 'dist/demo' : 'dist/index'
if (demo) {
  // The public snapshot excludes unreviewed leads and diagnostic details.
  data.news = []
  data.sources = data.sources.map(({ name, url, ok, lastOK, count }) => ({
    name,
    url,
    ok,
    lastOK,
    count,
  }))
}
const result = await build({
  define: {
    'process.env.NODE_ENV': '"production"',
    __SITE_URL__: JSON.stringify(siteBase()),
    __PUBLIC_DEMO__: JSON.stringify(demo),
    __COUNT_USAGE__: JSON.stringify(demo && !pages),
  },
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
  [...notices, await readFile('site/qr-license.txt', 'utf8')].join('\n').replaceAll('--', '- -') +
  ' -->' +
  '<meta name="viewport" content="width=device-width,initial-scale=1">' +
  (demo ? head(pages ? siteBase().slice(0, -1) : undefined) : '<title>Perk Radar · AI 福利雷达</title>') +
  '<link rel="icon" href="data:,">' +
  '<style>' +
  (await readFile('ui.css', 'utf8')) +
  '</style></head><body><div id="root">' +
  (demo ? initialPage(visible(offers)) : '') +
  '</div>' +
  '<script id="seed" type="application/json">' +
  JSON.stringify(data).replaceAll('<', '\\u003c') +
  '</script>' +
  '<script>' +
  chunk.code.replace(/<\/script/gi, '<\\/script') +
  '</script></body></html>'
await mkdir('dist', { recursive: true })
await writeFile(output + '.tmp', html)
await rename(output + '.tmp', output + '.html')
