// Explicit opt-in after reviewing dist/public. Never recursively remove a destination.
import { cp, readFile, readdir, stat, writeFile } from 'node:fs/promises'
import { siteBase } from '../site/config.mjs'
import { homepage } from '../discovery.mjs'

if (siteBase() !== homepage && !process.env.SITE_URL) throw Error('Specify the intended site URL')
const manifest = JSON.parse(await readFile('dist/public/catalog.json', 'utf8'))
const current = new Set(manifest.items.map((x) => x.id))
for (const folder of ['docs/offers', 'docs/en/offers']) {
  for (const entry of await readdir(folder, { withFileTypes: true }).catch((e) => {
    if (e.code === 'ENOENT') return []
    throw e
  })) {
    if (!entry.isDirectory() || !/^[a-z0-9-]+$/.test(entry.name) || current.has(entry.name)) continue
    const path = folder + '/' + entry.name + '/index.html'
    const old = await readFile(path, 'utf8')
    if (old.includes('Offer no longer listed.')) continue
    if (!old.includes('property="og:site_name" content="Perk Radar"'))
      throw Error('Manual review required for ' + path)
    await writeFile(
      path,
      '<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><title>Perk Radar</title><p>此条目已下架。Offer no longer listed.</p><a href="../../">Perk Radar</a>',
    )
  }
}
for (const file of ['index.html', 'catalog.json', 'sitemap.xml', 'feed.xml'])
  await stat('dist/public/' + file)
await cp('dist/public', 'docs', { recursive: true })
