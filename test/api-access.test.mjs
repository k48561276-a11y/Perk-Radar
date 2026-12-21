import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers } from '../catalog.mjs'
import { rank } from '../discovery.mjs'

const ids = 'grexlabs-keyless blockrun-keyless jina-reader jina-key you-mcp you-search pollinations-key openrouter-free-tier vercel-gateway-credit mercury-launch ocr-space liquid-api-trial firecrawl'.split(' ')
const api = rank(offers, 'api', Date.parse('2026-12-21T12:00:00Z'))

test('free API listings appear once with provider links in the API filter', () => {
  for (const id of ids) {
    const matches = api.filter(x => x.id === id)
    assert.equal(matches.length, 1, id)
    for (const link of [matches[0].url, matches[0].source]) assert.equal(new URL(link).protocol, 'https:')
  }
})

test('keyless routes are searchable separately from account grants', () => {
  for (const id of ['grexlabs-keyless', 'blockrun-keyless', 'jina-reader', 'you-mcp']) {
    const item = api.find(x => x.id === id)
    assert.match(item.rule[0], /免绑卡、免实名/)
    assert.match(item.rule[1], /No signup/)
  }
  for (const id of ['you-search', 'jina-key', 'mercury-launch']) {
    assert.doesNotMatch(api.find(x => x.id === id).rule[0], /免实名/)
  }
})
