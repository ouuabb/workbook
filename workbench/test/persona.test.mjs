import test from 'node:test'
import assert from 'node:assert/strict'

import {
  COACH_SYSTEM_PROMPT,
  buildSuggestions,
  detectIntent,
  intentGuidance,
} from '../coach/persona.mjs'

test('按学习者意图分流讲解方式', () => {
  assert.equal(detectIntent('setup 是什么？'), 'concept')
  assert.equal(detectIntent('为什么这里报错？', { hasError: true }), 'debug')
  assert.equal(detectIntent('这个报错什么意思？'), 'debug')
  assert.equal(detectIntent('理解题怎么答？'), 'understanding')
  assert.equal(detectIntent('展开讲讲'), 'expand')
  assert.equal(detectIntent('那为什么不能用普通变量？', { hasHistory: true }), 'followup')
  assert.equal(detectIntent('下一步做什么？'), 'next_step')
  assert.equal(detectIntent('给我看完整答案'), 'answer_check')
  assert.match(intentGuidance('followup'), /上一轮/)
  assert.match(intentGuidance('followup'), /不要写/)
})

test('提示词保持有据和解题边界，并生成不重复的追问建议', () => {
  assert.match(COACH_SYSTEM_PROMPT, /只能来自知识卡片/)
  assert.match(COACH_SYSTEM_PROMPT, /不替学习者完成本题 TODO/)
  const suggestions = buildSuggestions({ intent: 'concept', question: '为什么会这样？' })
  assert.ok(suggestions.length >= 2 && suggestions.length <= 3)
  assert.equal(suggestions.includes('为什么会这样？'), false)
  const debug = buildSuggestions({ intent: 'debug', hasError: true })
  assert.equal(debug.length, 3)
})
