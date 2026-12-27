import { CoachError } from './errors.mjs'
import { FLOW_STEP_LABELS, PROGRESS_LABELS } from './state.mjs'
import { clipToTokens, estimateTextTokens } from './tokens.mjs'
import { cardHash } from './zx.mjs'

export const COACH_LIMITS = {
  maxCards: 6,
  maxRounds: 8,
  maxAnswerRepairs: 1,
  maxToolCallsPerRound: 6,
  maxToolChars: 60_000,
  maxHistoryMessages: 6,
  historyChars: 2_500,
  docsChars: 7_000,
  filesChars: 18_000,
  minFileChars: 800,
  anchorChars: 32_000,
  toolCardChars: 16_000,
}

const SYSTEM_PROMPT = `你是 Workbook 练习的实时讲解员，陪练习者走完当前这道单点练习。

依据规则（必须遵守）：
1. 回答中的事实与知识点只能来自知识卡片。当前练习对应的“锚点知识卡”已经提供（超长时为节选，内容末尾会标“已截断”），可以直接引用；其他卡片必须先用工具读到全文后才能作为依据。
2. 搜索结果只是候选，只能看到摘要，不能直接当作依据；要引用某张卡，必须先调用 get_card 取得全文。
3. 不要假定学习者已经掌握前置概念。回答前判断讲清这个问题还需要哪些概念：可能是前置机制、易混区别、边界条件或关联知识；主动调用 search_cards 搜索候选卡片，需要时用 relations 查看关联，再用 get_card 取全文。搜索和关系是补充知识来源的主要路径之一，可以多搜几次，但不要超过本次取卡上限。
4. 不得使用模型自己的知识补充卡片里没有的内容。取卡后仍没有覆盖的，明确写“知识库未覆盖”，并简要说明搜索过哪些关键词。
5. 每处关键结论都要标出来源卡片编号（例如 VUE3-1.1.1）；只能引用已经取得全文的卡片，不能编造卡号或标题。每个关键结论所标的卡号必须确实包含该结论，不能只引本题卡号来支撑卡片里没有的内容。
6. 回答要还原完整的知识点，而不是只回一句话：把概念定义、为什么这样设计或工作、最小示例、边界与常见错误讲清楚，并把这套知识落到学习者当前的练习上。
7. 解题边界：不直接替学习者完成本题 TODO，也不要在“下一步”里给出可以直接照抄的本题完整代码。给出思路、关键写法要点和可自行核对的检查项；知识卡里的最小示例可以在“知识点还原”中用于讲解，但要说明它对应本题哪一步、哪里由学习者自己补全。只有学习者明确说“给我看完整答案/对照答案”时才可给出本题完整代码，且仍不直接写文件。
8. 理解题由学习者自己作答：不要逐题代写标准答案或关键点；用知识点机制解释即可，必要时提示回答方向或针对学习者的作答点评。
9. 学习者正在本地工作台的练习页里，上下文包含当前步骤、打开的文件和预览控制台。引导时优先指向工作台里的操作（开始本题、预览、文档页签、理解题、验收单），不要默认让学习者另开终端运行 npm run ex 或 npm install；只有工作台无法完成或学习者说自己在终端操作时才给终端命令。

回答格式（用中文，直接、清楚，不要客套）：
【知识点还原】
用完整段落讲清这个知识点（概念、机制、最小示例、边界）。
【对应你当前这一步】
结合当前文件、报错或学习进度，指出学习者现在卡在哪里、这段内容与代码怎么对应。
【下一步】
一个最小可执行的下一步动作或一个需要学习者回答的核对问题。
最后附一行来源：卡片编号列表；没有引用任何卡时写“来源：无”。`

const GROUNDING_SYSTEM_PROMPT = `你是讲解回答中【知识点还原】部分的卡片依据核查员。
只能依据用户提供的卡片节选核查该部分的知识性结论，不要使用你自己的知识。
不要核查【对应你当前这一步】和【下一步】里关于当前练习文件、代码、进度、操作或界面状态的描述，这些来自学习者的本地上下文，不在你的核查范围。
找出【知识点还原】中无法由卡片节选支持的关键知识性结论，只列简短要点，不要改写完整回答。
不确定的内容不要列为问题。只输出 JSON：{"unsupported":["..."]}；没有问题时输出 {"unsupported":[]}。`

const TOOL_DEFS = [
  {
    type: 'function',
    function: {
      name: 'search_cards',
      description:
        '按关键词搜索 zx 知识卡片，只返回候选卡片摘要和 rid，不能作为引用依据。用于发现讲清问题所需的前置、关联或对比卡片。',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: '搜索关键词，尽量简短具体' },
          limit: { type: 'integer', description: '返回数量，1 到 10，默认 8' },
        },
        required: ['query'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_card',
      description:
        '按 rid 读取一张知识卡片的正文（超长时会标明已截断）。引用任何卡片前必须先调用它取得正文。',
      parameters: {
        type: 'object',
        properties: {
          rid: { type: 'string', description: '卡片资源的 rid' },
        },
        required: ['rid'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'relations',
      description:
        '查看一张知识卡片的关系边，返回关联卡片的 rid。用于发现前置、对比或关联卡片；引用前仍需用 get_card 取得全文。',
      parameters: {
        type: 'object',
        properties: {
          rid: { type: 'string', description: '卡片资源的 rid' },
          dir: { type: 'string', enum: ['out', 'in', 'both'], description: '查询方向，默认 both' },
        },
        required: ['rid'],
        additionalProperties: false,
      },
    },
  },
]

function clip(value, limit) {
  const text = String(value ?? '')
  if (text.length <= limit) return text
  return `${text.slice(0, limit)}\n…（已截断，原长 ${text.length} 字符）`
}

function computeTokenBudgets({ contextWindow, maxOutputTokens, question }) {
  const window = Number(contextWindow)
  if (!Number.isFinite(window) || window <= 0) return null
  const configuredOutput = Number(maxOutputTokens)
  const output =
    Number.isFinite(configuredOutput) && configuredOutput > 0 ? Math.floor(configuredOutput) : 8192
  const inputTokens = Math.max(2048, Math.floor(window - output - 1024))
  const historyTokens = Math.min(3000, Math.max(300, Math.floor(inputTokens * 0.06)))
  const toolTokens = Math.min(12000, Math.max(1500, Math.floor(inputTokens * 0.25)))
  const fixed =
    estimateTextTokens(SYSTEM_PROMPT) + estimateTextTokens(JSON.stringify(TOOL_DEFS)) + 512
  const questionTokens = estimateTextTokens(question) + 64
  const materialsTokens = Math.max(
    1200,
    inputTokens - historyTokens - toolTokens - fixed - questionTokens,
  )
  return {
    historyTokens,
    toolTokens,
    materialsTokens,
    anchorTokens: Math.max(400, Math.floor(materialsTokens * 0.45)),
    docsTokens: Math.max(300, Math.floor(materialsTokens * 0.2)),
    filesTokens: Math.max(300, Math.floor(materialsTokens * 0.25)),
    logsTokens: Math.max(100, Math.floor(materialsTokens * 0.05)),
  }
}

const CARD_NUMBER_PATTERN = /^[A-Z][A-Z0-9]*-[0-9][0-9A-Za-z.]*$/

function identityOf(card, manifest) {
  const known = manifest.exercises.find((item) => item.cardRid === card.rid)
  if (known) {
    return { cardNumber: known.cardNumber, cardTitle: known.cardTitle }
  }
  const name = String(card.name || '')
  const match = /^(\S+)\s+(.*)$/.exec(name)
  if (match && CARD_NUMBER_PATTERN.test(match[1])) {
    return { cardNumber: match[1], cardTitle: match[2] }
  }
  return { cardNumber: '', cardTitle: name }
}

function cardNumberFromName(name) {
  const match = /^(\S+)\s+(.*)$/.exec(String(name || ''))
  return match && CARD_NUMBER_PATTERN.test(match[1]) ? match[1] : ''
}

function formatLogs(clientLogs = [], serverLogs = '') {
  const lines = []
  for (const log of serverLogs.trim().split(/\r?\n/)) {
    if (log.trim() === '') continue
    lines.push(`[vite] ${log}`)
  }
  for (const log of clientLogs) {
    if (!log || typeof log !== 'object') continue
    const text = String(log.text ?? '').trim()
    if (text === '') continue
    lines.push(`[console.${log.level || 'log'}] ${text}`)
  }
  return clip(lines.slice(-60).join('\n'), 4000)
}

function buildContextMessage({
  entry,
  docs,
  files,
  activeFile,
  clientLogs,
  serverLogs,
  progress,
  flowStep,
  anchorCard,
  anchorText,
  drift,
  question,
  budgets,
}) {
  const parts = []
  parts.push(`当前练习：${entry.track}/${entry.slug}（${entry.stage}）`)
  parts.push(`知识卡：${entry.cardNumber} ${entry.cardTitle}（rid=${entry.cardRid}）`)
  parts.push(
    `学习者进度：${PROGRESS_LABELS[progress] || progress || '未开始'}；当前步骤：${
      FLOW_STEP_LABELS[flowStep] || '读知识索引'
    }`,
  )
  if (drift) {
    parts.push(
      '注意：线上锚点知识卡与练习清单快照 cardHash 不一致，说明卡片已更新或改名。以线上最新卡为准，并提醒学习者练习侧的说明可能滞后。',
    )
  }

  parts.push('', '===== 练习材料（本地）=====')
  const sections = [
    ['知识索引.md（提炼版）', docs.knowledge],
    ['README.md', docs.readme],
    ['理解题.md', docs.understanding],
    ['验收单', docs.acceptance],
  ]
  const docLimit = budgets ? Math.max(80, Math.floor(budgets.docsTokens / 4)) : COACH_LIMITS.docsChars
  for (const [label, content] of sections) {
    if (!content || !String(content).trim()) continue
    parts.push(
      `--- ${label} ---`,
      budgets ? clipToTokens(content, docLimit) : clip(content, docLimit),
    )
  }

  const visibleFiles = files.filter((file) => file.path !== '理解题.md')
  if (visibleFiles.length > 0) {
    parts.push('', '===== 练习文件 =====')
    const perFile = budgets
      ? Math.max(120, Math.floor(budgets.filesTokens / visibleFiles.length))
      : Math.max(
          COACH_LIMITS.minFileChars,
          Math.floor(COACH_LIMITS.filesChars / visibleFiles.length),
        )
    for (const file of visibleFiles) {
      const marker = file.path === activeFile ? '（当前打开）' : ''
      parts.push(
        `--- 文件 ${file.path}${marker} ---`,
        budgets ? clipToTokens(file.content, perFile) : clip(file.content, perFile),
      )
    }
  }

  const logs = formatLogs(clientLogs, serverLogs)
  if (logs) {
    parts.push(
      '',
      '===== 预览控制台最近输出 =====',
      budgets ? clipToTokens(logs, budgets.logsTokens) : logs,
    )
  }

  parts.push(
    '',
    `===== 锚点知识卡（${anchorCard.name}，rid=${anchorCard.rid}，rev=${anchorCard.rev ?? '?'}）=====`,
    anchorText,
  )
  parts.push('', '===== 学习者的问题 =====', question)
  return parts.join('\n')
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function stripCode(text) {
  return String(text ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`\n]*`/g, ' ')
}

function citedCardNumbers(text, manifest) {
  const source = stripCode(text)
  const found = new Set()
  for (const item of manifest.exercises) {
    const number = String(item.cardNumber || '')
    if (!number) continue
    const pattern = new RegExp(
      `(^|[^A-Za-z0-9._-])${escapeRegExp(number)}(?![A-Za-z0-9._-])`,
    )
    if (pattern.test(source)) found.add(number)
  }
  const prefixes = new Set()
  for (const item of manifest.exercises) {
    const number = String(item.cardNumber || '')
    const cut = number.lastIndexOf('-')
    if (cut > 0) prefixes.add(number.slice(0, cut))
  }
  if (prefixes.size > 0) {
    const alternatives = [...prefixes]
      .sort((left, right) => right.length - left.length)
      .map(escapeRegExp)
    const pattern = new RegExp(
      `(^|[^A-Za-z0-9._-])(${alternatives.join('|')}-[0-9][0-9A-Za-z.]*)(?![A-Za-z0-9._-])`,
      'g',
    )
    for (const match of source.matchAll(pattern)) found.add(match[2])
  }
  return [...found]
}

function unfetchedCitations(text, manifest, fetched) {
  const available = new Set()
  for (const card of fetched.values()) {
    if (card.cardNumber) available.add(card.cardNumber)
  }
  return citedCardNumbers(text, manifest).filter((number) => !available.has(number))
}

function describeToolResult(name, result, index, total) {
  const prefix = `${name || '工具'}（${index}/${total}）`
  if (result?.error) return `${prefix} 未成功：${clip(result.error, 120)}`
  if (name === 'search_cards') {
    return `已搜索候选卡：${Array.isArray(result.cards) ? result.cards.length : 0} 张`
  }
  if (name === 'get_card') {
    return `已取卡片：${result.cardNumber || result.name || result.rid || ''}${
      result.truncated ? '（节选）' : ''
    }`
  }
  if (name === 'relations') {
    return `已查关联卡：${Array.isArray(result.relations) ? result.relations.length : 0} 条`
  }
  return `${prefix} 完成`
}

async function checkGrounding({ answer, cards, callModel, signal, emit }) {
  const excerpts = cards
    .map(
      (card) =>
        `--- ${card.cardNumber || card.name}（rid=${card.rid}）---\n${clipToTokens(card.content, 600)}`,
    )
    .join('\n\n')
  const messages = [
    { role: 'system', content: GROUNDING_SYSTEM_PROMPT },
    {
      role: 'user',
      content: `待核查回答（仅知识点还原）：\n${answer}\n\n卡片节选：\n${excerpts}\n\n只输出 JSON：{"unsupported":["..."]}；没有问题时输出 {"unsupported":[]}。`,
    },
  ]
  emit({ type: 'status', text: '正在核查回答的卡片依据…' })
  try {
    const response = await callModel(messages, [], { signal })
    const text = String(response?.content || '').trim()
    const match = text.match(/\{[\s\S]*\}/)
    if (!match) return []
    const parsed = JSON.parse(match[0])
    const list = Array.isArray(parsed?.unsupported) ? parsed.unsupported : []
    return list.map((item) => clip(String(item), 160)).filter(Boolean).slice(0, 3)
  } catch (error) {
    if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
    return []
  }
}

function knowledgeSection(answer) {
  const text = String(answer ?? '')
  const start = text.indexOf('【知识点还原】')
  if (start < 0) return text
  const rest = text.slice(start + '【知识点还原】'.length)
  const end = rest.search(/\n\s*【(?:对应你当前这一步|下一步)】/)
  return (end >= 0 ? rest.slice(0, end) : rest).trim()
}

export async function askCoach({
  manifest,
  entry,
  docs = {},
  files = [],
  activeFile = '',
  clientLogs = [],
  serverLogs = '',
  progress = 'todo',
  flowStep = 'read',
  question,
  history = [],
  contextWindow,
  maxOutputTokens,
  verifyGrounding = false,
  onEvent,
  signal,
  zx,
  callModel,
  limits = {},
}) {
  const maxCards = limits.maxCards ?? COACH_LIMITS.maxCards
  const maxRounds = limits.maxRounds ?? COACH_LIMITS.maxRounds
  const maxAnswerRepairs = limits.maxAnswerRepairs ?? COACH_LIMITS.maxAnswerRepairs
  const maxToolCallsPerRound = limits.maxToolCallsPerRound ?? COACH_LIMITS.maxToolCallsPerRound
  const maxToolChars = limits.maxToolChars ?? COACH_LIMITS.maxToolChars
  const toolCardChars = limits.toolCardChars ?? COACH_LIMITS.toolCardChars
  const maxHistoryMessages = limits.maxHistoryMessages ?? COACH_LIMITS.maxHistoryMessages
  const historyChars = limits.historyChars ?? COACH_LIMITS.historyChars

  const emit = (event) => {
    if (typeof onEvent !== 'function') return
    try {
      onEvent(event)
    } catch {
      // 客户端断开时由 res 的 close 事件负责取消。
    }
  }
  const wantsStream = typeof onEvent === 'function'
  const ensureActive = () => {
    if (signal?.aborted) throw new CoachError(499, '已取消')
  }

  const cleanQuestion = String(question ?? '').trim()
  if (!cleanQuestion) throw new CoachError(400, '问题不能为空')
  if (cleanQuestion.length > 8000) throw new CoachError(413, '问题过长，请控制在 8000 字以内')
  const budgets = computeTokenBudgets({ contextWindow, maxOutputTokens, question: cleanQuestion })

  const historySource = (Array.isArray(history) ? history : []).slice(-maxHistoryMessages)
  const historyPerMessage = budgets
    ? Math.max(80, Math.floor(budgets.historyTokens / Math.max(1, historySource.length)))
    : null
  const priorMessages = historySource
    .map((item) => {
      const content = String(item?.content ?? '').trim()
      return {
        role: item?.role === 'assistant' ? 'assistant' : 'user',
        content:
          historyPerMessage !== null
            ? clipToTokens(content, historyPerMessage)
            : clip(content, historyChars),
      }
    })
    .filter((item) => item.content)

  ensureActive()
  emit({ type: 'status', text: '正在读取本题的锚点知识卡…' })
  const anchorCard = await zx.getCard(entry.cardRid)
  if (anchorCard.rid !== entry.cardRid) {
    throw new CoachError(502, 'zx 返回的卡片与请求的 rid 不一致')
  }
  if (anchorCard.type && anchorCard.type !== 'knowledge-card') {
    throw new CoachError(502, `锚点资源不是知识卡片：${anchorCard.type}`)
  }
  const anchorNumber = cardNumberFromName(anchorCard.name)
  if (anchorNumber !== entry.cardNumber) {
    throw new CoachError(
      409,
      `线上卡片编号与练习清单不一致：期望 ${entry.cardNumber}，实际「${anchorCard.name}」；请先核对卡片与清单。`,
    )
  }
  const expectedName = `${entry.cardNumber} ${entry.cardTitle}`
  const renamed = anchorCard.name !== expectedName
  const drift = renamed || cardHash(anchorCard.name, anchorCard.content) !== entry.cardHash
  const anchorContent = String(anchorCard.content || '')
  const anchorText = budgets
    ? clipToTokens(anchorContent, budgets.anchorTokens)
    : clip(anchorContent, COACH_LIMITS.anchorChars)
  const anchorTruncated = anchorText !== anchorContent
  emit({ type: 'status', text: '锚点知识卡已就绪，正在准备讲解…' })

  const fetched = new Map()
  function addCard(card, role) {
    if (fetched.has(card.rid)) return fetched.get(card.rid)
    const identity = identityOf(card, manifest)
    const record = {
      rid: card.rid,
      name: card.name || '',
      cardNumber: identity.cardNumber,
      cardTitle: identity.cardTitle,
      content: String(card.content || ''),
      rev: card.rev,
      role,
      url: manifest.cardBaseUrl ? `${manifest.cardBaseUrl}/${card.rid}` : '',
      truncated: false,
    }
    fetched.set(card.rid, record)
    return record
  }
  const anchorRecord = addCard(anchorCard, 'anchor')
  anchorRecord.truncated = anchorTruncated

  const toolLog = []

  async function runTool(name, rawArgs) {
    let args = {}
    if (typeof rawArgs === 'string' && rawArgs.trim() !== '') {
      try {
        args = JSON.parse(rawArgs)
      } catch {
        return { error: '工具参数不是合法 JSON' }
      }
    } else if (rawArgs && typeof rawArgs === 'object') {
      args = rawArgs
    }
    if (!args || typeof args !== 'object' || Array.isArray(args)) args = {}
    toolLog.push({ name })
    ensureActive()

    if (name === 'search_cards') {
      const query = String(args.query ?? '').trim()
      if (!query) return { error: 'query 不能为空' }
      if (query.length > 200) return { error: 'query 不能超过 200 字' }
      const limit = Number.isInteger(args.limit) ? Math.min(Math.max(args.limit, 1), 10) : 8
      try {
        const cards = await zx.searchCards(query, limit)
        return {
          query,
          returned: cards.length,
          cards: cards.map((card) => ({ ...card, alreadyFetched: fetched.has(card.rid) })),
          hint: '这些只是候选摘要，不能作为依据；需要引用时先 get_card 取全文。',
        }
      } catch (error) {
        if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
        return { error: error.message || String(error) }
      }
    }

    if (name === 'get_card') {
      const rid = String(args.rid ?? '').trim()
      if (!rid) return { error: 'rid 不能为空' }
      const existing = fetched.get(rid)
      if (existing) {
        return {
          alreadyFetched: true,
          rid,
          cardNumber: existing.cardNumber,
          cardTitle: existing.cardTitle,
          name: existing.name,
          truncated: Boolean(existing.truncated),
        }
      }
      if (fetched.size >= maxCards) {
        return { error: `本次最多取 ${maxCards} 张知识卡全文，已经达到上限；请基于已取得全文的卡片回答` }
      }
      try {
        const card = await zx.getCard(rid)
        if (card.type && card.type !== 'knowledge-card') {
          return { error: `rid ${rid} 不是知识卡片（type=${card.type}），不能作为知识依据` }
        }
        const record = addCard(card, 'supplement')
        const fullContent = String(card.content || '')
        const shown = budgets
          ? clipToTokens(fullContent, Math.max(300, Math.floor(budgets.toolTokens * 0.75)))
          : clip(fullContent, toolCardChars)
        const truncated = shown !== fullContent
        if (truncated) record.truncated = true
        return {
          rid,
          cardNumber: record.cardNumber,
          cardTitle: record.cardTitle,
          name: card.name,
          rev: card.rev,
          content: shown,
          truncated,
          originalLength: fullContent.length,
        }
      } catch (error) {
        if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
        return { error: error.message || String(error) }
      }
    }

    if (name === 'relations') {
      const rid = String(args.rid ?? '').trim()
      if (!rid) return { error: 'rid 不能为空' }
      const dir = ['out', 'in', 'both'].includes(args.dir) ? args.dir : 'both'
      try {
        const relations = await zx.relations(rid, dir)
        const neighbors = [
          ...new Set(
            relations
              .map((item) => (item.fromRid === rid ? item.toRid : item.fromRid))
              .filter((item) => item && item !== rid),
          ),
        ]
        return {
          rid,
          dir,
          relations,
          neighborRids: neighbors.slice(0, 20),
          hint: 'relations 只给关系边的 rid，不作为依据；要引用邻接卡片先 get_card 取全文。',
        }
      } catch (error) {
        if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
        return { error: error.message || String(error) }
      }
    }

    return { error: `未知工具：${name}` }
  }

  const messages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...priorMessages,
    {
      role: 'user',
      content: buildContextMessage({
        entry,
        docs,
        files,
        activeFile,
        clientLogs,
        serverLogs,
        progress,
        flowStep,
        anchorCard,
        anchorText,
        drift,
        question: cleanQuestion,
        budgets,
      }),
    },
  ]

  let finalText = ''
  let finishReason = ''
  let rounds = 0
  let toolChars = 0
  let toolTokens = 0
  const budgetError = {
    error:
      '本次提问的工具结果总量上限已用完，请基于已经取得全文的卡片直接回答；需要引用其他卡片时先说明知识库未覆盖。',
  }

  while (rounds < maxRounds) {
    ensureActive()
    rounds += 1
    emit({ type: 'status', text: rounds === 1 ? '正在查卡和思考…' : `第 ${rounds} 轮：继续查卡和思考…` })
    let streamedThisRound = false
    const message = await callModel(messages, TOOL_DEFS, {
      signal,
      onDelta: wantsStream
        ? (text) => {
            if (!text) return
            streamedThisRound = true
            emit({ type: 'delta', text })
          }
        : undefined,
    })
    if (!message || typeof message !== 'object') {
      throw new CoachError(502, '模型返回空响应')
    }
    if (message.finishReason) finishReason = String(message.finishReason)
    const toolCalls = Array.isArray(message.tool_calls) ? message.tool_calls : []
    if (toolCalls.length > 0) {
      if (streamedThisRound) emit({ type: 'reset' })
      messages.push({ role: 'assistant', content: message.content || '', tool_calls: toolCalls })
      for (const [index, call] of toolCalls.entries()) {
        const name = call?.function?.name || ''
        ensureActive()
        let result
        if (index >= maxToolCallsPerRound) {
          result = {
            error: `每轮最多执行 ${maxToolCallsPerRound} 个工具调用，本次调用已忽略；请合并检索后继续。`,
          }
        } else {
          emit({
            type: 'status',
            text: `正在执行 ${name || '工具'}（${index + 1}/${toolCalls.length}）…`,
          })
          try {
            result = await runTool(name, call?.function?.arguments ?? '')
          } catch (error) {
            if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
            result = { error: error.message || String(error) }
          }
        }
        let content = JSON.stringify(result)
        const contentTokens = estimateTextTokens(content)
        if (
          toolChars + content.length > maxToolChars ||
          (budgets && toolTokens + contentTokens > budgets.toolTokens)
        ) {
          content = JSON.stringify(budgetError)
        } else {
          toolChars += content.length
          toolTokens += contentTokens
        }
        messages.push({
          role: 'tool',
          tool_call_id: call?.id || '',
          content,
        })
        emit({ type: 'status', text: describeToolResult(name, result, index + 1, toolCalls.length) })
      }
      continue
    }
    finalText = String(message.content || '').trim()
    break
  }

  if (!finalText) {
    ensureActive()
    emit({ type: 'status', text: '正在基于已取得的知识卡整理回答…' })
    messages.push({
      role: 'user',
      content:
        '请停止检索，基于目前已经取得全文的知识卡直接给出最终回答；如果卡片不足以回答，明确说明知识库未覆盖。',
    })
    const last = await callModel(messages, [], {
      signal,
      onDelta: wantsStream
        ? (text) => {
            if (text) emit({ type: 'delta', text })
          }
        : undefined,
    })
    finalText = String(last?.content || '').trim()
    finishReason = String(last?.finishReason || finishReason || '')
    rounds += 1
  }
  if (!finalText) throw new CoachError(502, '模型没有给出回答')

  const warnings = []
  if (drift) {
    warnings.push(
      '线上知识卡与练习清单快照不一致（卡片已更新或改名），本次以线上最新卡片为准；练习的说明和知识索引可能滞后。',
    )
  }
  if (anchorTruncated) {
    warnings.push('本题锚点知识卡较长，本次只读取了节选；截断后的内容未参与讲解。')
  }

  let repairs = 0
  let badCitations = unfetchedCitations(finalText, manifest, fetched)
  while (badCitations.length > 0 && repairs < maxAnswerRepairs) {
    ensureActive()
    repairs += 1
    emit({ type: 'reset' })
    emit({ type: 'status', text: '正在修正引用…' })
    const available = [...fetched.values()]
      .map((card) => (card.cardNumber ? card.cardNumber : card.name))
      .filter(Boolean)
      .join('、')
    messages.push({ role: 'assistant', content: finalText })
    messages.push({
      role: 'user',
      content: `回答引用了还没有取得全文的卡片：${badCitations.join('、')}。请重写回答，只使用已取得全文的卡片（${available || '当前锚点卡'}）作为依据，删除或改正这些卡号，其余结构和结论保持不变；不要再调用工具。`,
    })
    const fixed = await callModel(messages, [], {
      signal,
      onDelta: wantsStream
        ? (text) => {
            if (text) emit({ type: 'delta', text })
          }
        : undefined,
    })
    const fixedText = String(fixed?.content || '').trim()
    if (fixedText) finalText = fixedText
    if (fixed?.finishReason) finishReason = String(fixed.finishReason)
    rounds += 1
    badCitations = unfetchedCitations(finalText, manifest, fetched)
  }
  if (badCitations.length > 0) {
    warnings.push(`回答中仍出现未取得全文的卡号：${badCitations.join('、')}，这些引用不能作为依据。`)
  }
  if (finishReason === 'length') {
    warnings.push(
      '回答因模型输出长度上限被截断（finish_reason=length）；可调大 model.maxTokens 或缩小问题与上下文后重试。',
    )
  } else if (finishReason === 'content_filter') {
    warnings.push('模型输出被内容策略截断（finish_reason=content_filter），回答可能不完整。')
  }

  if (verifyGrounding && fetched.size > 0) {
    const problems = await checkGrounding({
      answer: knowledgeSection(finalText),
      cards: [...fetched.values()],
      callModel,
      signal,
      emit,
    })
    if (problems.length > 0) {
      warnings.push(`语义自检提示：回答中可能有卡片未直接支持的内容：${problems.join('；')}`)
    }
  }

  const cited = new Set(citedCardNumbers(finalText, manifest))
  return {
    answer: finalText,
    sources: [...fetched.values()].map((card) => ({
      rid: card.rid,
      cardNumber: card.cardNumber,
      cardTitle: card.cardTitle,
      name: card.name,
      url: card.url,
      role: card.role,
      rev: card.rev,
      truncated: Boolean(card.truncated),
      cited: Boolean(card.cardNumber && cited.has(card.cardNumber)),
    })),
    warnings,
    finishReason: finishReason || undefined,
    rounds,
    tools: toolLog,
  }
}
