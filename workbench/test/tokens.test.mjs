import test from 'node:test'
import assert from 'node:assert/strict'

import { clipToTokens, estimateTextTokens } from '../coach/tokens.mjs'

test('CJK 文本按保守 token 估算并可裁剪到预算内', () => {
  assert.equal(estimateTextTokens('中文'), 2)
  assert.equal(estimateTextTokens('abcd'), 1)
  const text = '中文'.repeat(50)
  const clipped = clipToTokens(text, 60)
  assert.ok(estimateTextTokens(clipped) <= 60)
  assert.match(clipped, /已截断/)
  assert.ok(clipped.length < text.length)
  assert.equal(clipToTokens('短', 10), '短')
})
