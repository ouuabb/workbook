import test from 'node:test'
import assert from 'node:assert/strict'

import { askCoach } from '../coach/coach.mjs'
import { cardHash } from '../coach/zx.mjs'

const anchor = {
  rid: 'rid-anchor',
  type: 'knowledge-card',
  name: 'VUE3-1.1.1 setup 是什么',
  content: '## 概念\nsetup 是组合式 API 的入口。\n## 最小示例\nconst count = ref(0)',
  rev: 2,
  public: true,
}
const prereq = {
  rid: 'rid-prereq',
  type: 'knowledge-card',
  name: 'VUE3-1.0.1 ref 是什么',
  content: '## 概念\nref 创建一个响应式引用，JS 里 .value 读写。',
  rev: 1,
  public: true,
}

function makeManifest(overrides = {}) {
  return {
    cardBaseUrl: 'https://zx.example/cards',
    exercises: [
      {
        track: 'vue3-core',
        slug: 'setup-function',
        stage: '01-setup',
        order: 1,
        status: 'active',
        cardNumber: 'VUE3-1.1.1',
        cardTitle: 'setup 是什么',
        cardRid: 'rid-anchor',
        cardHash: cardHash(anchor.name, anchor.content),
        ...overrides,
      },
      {
        track: 'vue3-core',
        slug: 'ref-basics',
        stage: '01-setup',
        order: 2,
        status: 'active',
        cardNumber: 'VUE3-1.0.1',
        cardTitle: 'ref 是什么',
        cardRid: 'rid-prereq',
        cardHash: cardHash(prereq.name, prereq.content),
      },
      {
        track: 'vue3-core',
        slug: 'other',
        stage: '01-setup',
        order: 3,
        status: 'active',
        cardNumber: 'VUE3-9.9.9',
        cardTitle: 'other',
        cardRid: 'rid-other',
        cardHash: 'sha256:other',
      },
    ],
  }
}

function makeZx() {
  return {
    async getCard(rid) {
      if (rid === anchor.rid) return { ...anchor }
      if (rid === prereq.rid) return { ...prereq }
      throw new Error(`找不到卡片：${rid}`)
    },
    async searchCards() {
      return [
        {
          rid: prereq.rid,
          name: prereq.name,
          type: 'knowledge-card',
          public: true,
          preview: 'ref 创建一个响应式引用',
        },
      ]
    },
    async relations() {
      return []
    },
  }
}

function makeModel(responder) {
  const calls = []
  async function callModel(messages, tools = [], options = {}) {
    calls.push({ messages: JSON.parse(JSON.stringify(messages)), tools, options })
    return responder({ calls, messages, tools, options })
  }
  callModel.calls = calls
  return callModel
}

function toolCall(id, name, args) {
  return {
    role: 'assistant',
    content: '',
    tool_calls: [{ id, type: 'function', function: { name, arguments: JSON.stringify(args) } }],
  }
}

test('先检索候选再取全文，最终回答引用锚点卡和补充卡', async () => {
  const manifest = makeManifest()
  const entry = manifest.exercises[0]
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) return toolCall('t1', 'search_cards', { query: 'ref' })
    if (calls.length === 2) return toolCall('t2', 'get_card', { rid: prereq.rid })
    return {
      role: 'assistant',
      content:
        '【知识点还原】setup 是入口，ref 是响应式引用（VUE3-1.1.1、VUE3-1.0.1）。\n【对应你当前这一步】这里的 count 需要 .value。\n【下一步】把 count 用 ref 包起来。\n来源：VUE3-1.1.1、VUE3-1.0.1',
    }
  })

  const result = await askCoach({
    manifest,
    entry,
    docs: { readme: 'README 内容', knowledge: '知识索引', understanding: '理解题', acceptance: '验收单' },
    files: [{ path: 'src/App.vue', content: '<script setup>const count = ref(0)</script>' }],
    activeFile: 'src/App.vue',
    question: '为什么这里要写 count.value？',
    zx: makeZx(),
    callModel: model,
  })

  assert.match(result.answer, /VUE3-1\.0\.1/)
  assert.deepEqual(
    result.sources.map((source) => [source.rid, source.role]),
    [
      [anchor.rid, 'anchor'],
      [prereq.rid, 'supplement'],
    ],
  )
  assert.equal(result.sources[1].url, 'https://zx.example/cards/rid-prereq')
  assert.deepEqual(
    result.tools.map((tool) => tool.name),
    ['search_cards', 'get_card'],
  )
  assert.equal(model.calls.length, 3)

  const firstPrompt = model.calls[0].messages[1].content
  assert.match(firstPrompt, /setup 是组合式 API 的入口/)
  assert.match(firstPrompt, /README 内容/)
  assert.match(firstPrompt, /const count = ref\(0\)/)
  assert.match(firstPrompt, /为什么这里要写 count\.value/)
})

test('搜索候选不算依据，只有取过全文的卡片进入 sources', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) return toolCall('t1', 'search_cards', { query: 'ref' })
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })

  assert.deepEqual(result.sources.map((source) => source.rid), [anchor.rid])
  assert.equal(result.tools.length, 1)
})

test('引用未取全文的卡片时自动修正回答', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) {
      return {
        role: 'assistant',
        content: '【知识点还原】这个知识点也见 VUE3-9.9.9。\n来源：VUE3-9.9.9',
      }
    }
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })

  assert.equal(model.calls.length, 2)
  assert.doesNotMatch(result.answer, /VUE3-9\.9\.9/)
  assert.equal(result.warnings.length, 0)
})

test('修正后仍引用未取全文卡片时给出警告', async () => {
  const manifest = makeManifest()
  const bad = {
    role: 'assistant',
    content: '【知识点还原】也见 VUE3-9.9.9。\n来源：VUE3-9.9.9',
  }
  const model = makeModel(() => bad)

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })

  assert.equal(model.calls.length, 2)
  assert.ok(result.warnings.some((warning) => warning.includes('VUE3-9.9.9')))
})

test('回答编造清单之外的卡号也会触发修正', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) {
      return {
        role: 'assistant',
        content: '【知识点还原】详见 VUE3-9.9.8。\n来源：VUE3-9.9.8',
      }
    }
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })

  assert.equal(model.calls.length, 2)
  assert.doesNotMatch(result.answer, /VUE3-9\.9\.8/)
  assert.equal(result.warnings.length, 0)
})

test('卡片与清单快照不一致时给出更新提示', async () => {
  const manifest = makeManifest({ cardHash: 'sha256:stale' })
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })

  assert.ok(result.warnings.some((warning) => warning.includes('卡片已更新')))
})

test('达到取卡上限与轮数上限后仍能给出回答', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls, tools }) => {
    if (tools.length > 0) return toolCall('t1', 'get_card', { rid: prereq.rid })
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })

  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
    limits: { maxRounds: 1, maxCards: 1 },
  })

  assert.deepEqual(result.sources.map((source) => source.rid), [anchor.rid])
  assert.ok(model.calls.length >= 2)
  const toolMessage = model.calls[1].messages.find(
    (message) => message.role === 'tool' && message.content.includes('最多取 1 张'),
  )
  assert.ok(toolMessage, '第二次模型调用应能看到取卡上限提示')
  assert.equal(result.answer.includes('VUE3-1.1.1'), true)
})

test('锚点卡片改名但编号一致时按漂移处理并给出警告', async () => {
  const manifest = makeManifest({ cardTitle: '另一个标题' })
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })
  assert.equal(result.answer.includes('VUE3-1.1.1'), true)
  assert.ok(result.warnings.some((warning) => warning.includes('改名')))
})

test('锚点卡片编号与清单不一致时直接报错', async () => {
  const manifest = makeManifest()
  const zx = makeZx()
  const original = zx.getCard
  zx.getCard = async (rid) => {
    if (rid === anchor.rid) return { ...anchor, name: 'VUE3-9.9.9 setup 是什么' }
    return original(rid)
  }
  await assert.rejects(
    () =>
      askCoach({
        manifest,
        entry: manifest.exercises[0],
        question: 'setup 是什么？',
        zx,
        callModel: async () => ({ role: 'assistant', content: 'x' }),
      }),
    /线上卡片编号与练习清单不一致/,
  )
})

test('UTF-8、SHA-256、ISO-8601 等技术词不会触发引用修正', async () => {
  const manifest = makeManifest()
  const model = makeModel(() => ({
    role: 'assistant',
    content:
      '【知识点还原】编码用 UTF-8，校验用 SHA-256，时间按 ISO-8601 表示（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: '这些标准怎么写？',
    zx: makeZx(),
    callModel: model,
  })
  assert.equal(model.calls.length, 1)
  assert.equal(result.warnings.length, 0)
})

test('历史问答会随本次提问带入模型上下文', async () => {
  const manifest = makeManifest()
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))
  await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: '那它为什么先执行？',
    history: [
      { role: 'user', content: 'setup 是什么？' },
      { role: 'assistant', content: 'setup 是组合式 API 的入口（VUE3-1.1.1）。' },
    ],
    zx: makeZx(),
    callModel: model,
  })
  const sent = model.calls[0].messages
  assert.deepEqual(
    sent.slice(1, 3).map((message) => [message.role, message.content]),
    [
      ['user', 'setup 是什么？'],
      ['assistant', 'setup 是组合式 API 的入口（VUE3-1.1.1）。'],
    ],
  )
  assert.match(sent[3].content, /那它为什么先执行？/)
})

test('理解题.md 不会以文件副本形式重复进入提示词', async () => {
  const manifest = makeManifest()
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))
  await askCoach({
    manifest,
    entry: manifest.exercises[0],
    docs: { understanding: 'UNIQUE-理解题正文', knowledge: '知识索引' },
    files: [
      { path: '理解题.md', content: 'DUPLICATE-FILE-COPY' },
      { path: 'src/App.vue', content: 'APP' },
    ],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })
  const prompt = model.calls[0].messages[1].content
  assert.equal(prompt.split('UNIQUE-理解题正文').length - 1, 1)
  assert.doesNotMatch(prompt, /DUPLICATE-FILE-COPY/)
})

test('每轮工具调用数有上限，超出的调用返回错误而不执行', async () => {
  const manifest = makeManifest()
  let toolRuns = 0
  const zx = makeZx()
  const originalSearch = zx.searchCards
  zx.searchCards = async (...args) => {
    toolRuns += 1
    return originalSearch(...args)
  }
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) {
      return {
        role: 'assistant',
        content: '',
        tool_calls: [
          {
            id: 't1',
            type: 'function',
            function: { name: 'search_cards', arguments: JSON.stringify({ query: 'ref' }) },
          },
          {
            id: 't2',
            type: 'function',
            function: { name: 'search_cards', arguments: JSON.stringify({ query: 'setup' }) },
          },
        ],
      }
    }
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx,
    callModel: model,
    limits: { maxToolCallsPerRound: 1 },
  })
  assert.equal(toolRuns, 1)
  const toolMessages = model.calls[1].messages.filter((message) => message.role === 'tool')
  assert.equal(toolMessages.length, 2)
  assert.match(toolMessages[1].content, /每轮最多执行 1 个工具调用/)
  assert.equal(result.tools.length, 1)
})

test('工具结果总量超限时返回错误并要求基于已取卡片回答', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) return toolCall('t1', 'search_cards', { query: 'ref' })
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
    limits: { maxToolChars: 10 },
  })
  const toolMessage = model.calls[1].messages.find((message) => message.role === 'tool')
  assert.match(toolMessage.content, /工具结果总量上限/)
  assert.equal(result.answer.includes('VUE3-1.1.1'), true)
})

test('模型因长度截断时在 warnings 中提示', async () => {
  const manifest = makeManifest()
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    finishReason: 'length',
  }))
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })
  assert.ok(result.warnings.some((warning) => warning.includes('finish_reason=length')))
  assert.equal(result.finishReason, 'length')
})

test('sources 标记回答中实际引用的卡片', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) return toolCall('t1', 'get_card', { rid: prereq.rid })
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
  })
  assert.deepEqual(
    result.sources.map((source) => [source.rid, source.cited]),
    [
      [anchor.rid, true],
      [prereq.rid, false],
    ],
  )
})

test('流式回答会推送阶段状态、增量并重置工具轮次内容', async () => {
  const manifest = makeManifest()
  const events = []
  const model = makeModel(({ calls, options }) => {
    if (calls.length === 1) {
      options.onDelta?.('先看看候选卡')
      return {
        role: 'assistant',
        content: '先看看候选卡',
        tool_calls: [
          {
            id: 't1',
            type: 'function',
            function: {
              name: 'search_cards',
              arguments: JSON.stringify({ query: 'ref' }),
            },
          },
        ],
      }
    }
    options.onDelta?.('【知识点还原】')
    options.onDelta?.('setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1')
    return {
      role: 'assistant',
      content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
    }
  })
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
    onEvent: (event) => events.push(event),
  })
  assert.ok(events.some((event) => event.type === 'status' && event.text.includes('知识卡')))
  assert.ok(events.some((event) => event.type === 'delta' && event.text.includes('先看看候选卡')))
  assert.ok(events.some((event) => event.type === 'reset'))
  const deltas = events
    .filter((event) => event.type === 'delta')
    .map((event) => event.text)
    .join('')
  assert.match(deltas, /setup 是入口/)
  assert.equal(result.answer.includes('VUE3-1.1.1'), true)
})

test('取消信号会中止讲解并返回 499', async () => {
  const manifest = makeManifest()
  const controller = new AbortController()
  controller.abort()
  await assert.rejects(
    () =>
      askCoach({
        manifest,
        entry: manifest.exercises[0],
        question: 'setup 是什么？',
        signal: controller.signal,
        zx: makeZx(),
        callModel: async () => ({ role: 'assistant', content: 'x' }),
      }),
    (error) => error.status === 499,
  )
})

test('上下文窗口会按 token 预算裁剪锚点卡并标注节选', async () => {
  const manifest = makeManifest()
  const longContent = '中文说明'.repeat(3000)
  const zx = makeZx()
  const original = zx.getCard
  zx.getCard = async (rid) =>
    rid === anchor.rid ? { ...anchor, content: longContent } : original(rid)
  const model = makeModel(() => ({
    role: 'assistant',
    content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
  }))
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx,
    callModel: model,
    contextWindow: 12000,
    maxOutputTokens: 2000,
  })
  const prompt = model.calls[0].messages[1].content
  assert.match(prompt, /已截断/)
  assert.equal(prompt.includes(longContent), false)
  assert.ok(result.warnings.some((warning) => warning.includes('锚点知识卡较长')))
  assert.equal(result.sources.find((source) => source.rid === anchor.rid).truncated, true)
})

test('语义自检返回问题时给出警告', async () => {
  const manifest = makeManifest()
  const model = makeModel(({ calls }) => {
    if (calls.length === 1) {
      return {
        role: 'assistant',
        content: '【知识点还原】setup 是入口（VUE3-1.1.1）。\n来源：VUE3-1.1.1',
      }
    }
    return {
      role: 'assistant',
      content: JSON.stringify({ unsupported: ['把 setup 说成生命周期钩子'] }),
    }
  })
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: 'setup 是什么？',
    zx: makeZx(),
    callModel: model,
    verifyGrounding: true,
  })
  assert.equal(model.calls.length, 2)
  assert.ok(result.warnings.some((warning) => warning.includes('语义自检提示')))
  assert.match(result.warnings.join(''), /生命周期钩子/)
})

test('讲解结果带意图、动态追问建议和当前状态摘要', async () => {
  const manifest = makeManifest()
  const model = makeModel(() => ({
    role: 'assistant',
    content:
      '先看你现在写的 count：ref 在 JS 代码里要通过 .value 读写（VUE3-1.1.1），模板里会自动解包。你能指出 count 那一行哪里不对吗？',
  }))
  const result = await askCoach({
    manifest,
    entry: manifest.exercises[0],
    question: '为什么不行？',
    files: [
      {
        path: 'src/App.vue',
        content: '<script setup>\n// TODO\nconst count = {}\n</script>',
      },
    ],
    activeFile: 'src/App.vue',
    clientLogs: [{ level: 'error', text: 'TypeError: count is not reactive' }],
    zx: makeZx(),
    callModel: model,
  })
  assert.equal(result.intent, 'debug')
  assert.ok(Array.isArray(result.suggestions) && result.suggestions.length >= 2)
  const prompt = model.calls[0].messages[1].content
  assert.match(prompt, /第 2 行：\/\/ TODO/)
  assert.match(prompt, /TypeError: count is not reactive/)
  assert.match(prompt, /报错\/卡住/)
})
