import { test } from 'node:test'
import assert from 'node:assert/strict'
import { offers } from '../catalog.mjs'
import { rank } from '../discovery.mjs'

const ids = 'grexlabs-keyless blockrun-keyless jina-reader jina-key you-mcp you-search pollinations-key openrouter-free-tier vercel-gateway-credit mercury-launch ocr-space liquid-api-trial firecrawl'.split(' ')
const api = rank(offers, 'api', Date.parse('2026-12-21T12:00:00Z'))

test('teacher API offers have bilingual context and exclude the demo from API results', () => {
  for (const id of 'tencent-tts tencent-asr tencent-exam-ocr bailian-asr bailian-tts baidu-tts baidu-asr xfyun-tts azure-speech-f0 notetakers-stt tokenhub bailian'.split(' ')) {
    const matches = api.filter(x => x.id === id)
    assert.equal(matches.length, 1, id)
    assert.match(matches[0].rule[0], /AI 教师/)
    assert.match(matches[0].rule[1], /AI tutor/)
    assert.equal(new URL(matches[0].source).protocol, 'https:')
  }
  assert.ok(!api.some(x => x.id === 'qwen-tts-demo'))
  assert.match(offers.find(x => x.id === 'qwen-tts-demo').rule[0], /演示/)
})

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
