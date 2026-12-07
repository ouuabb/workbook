import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..')
const contentRoot = path.join(root, 'content', 'courses')
const assetsRoot = path.join(root, 'assets')
const styleRoot = path.join(assetsRoot, 'css')
const styleParts = [
  '00-base.css',
  '10-home.css',
  '20-lesson.css',
  '30-extras.css',
  '40-practice.css',
  '50-source.css'
]
const startersRoot = path.join(root, 'starters')
const siteRoot = path.join(root, 'site')

// GitHub Actions 每次提交 SHA 不同；本地构建用时间戳，避免内置浏览器继续用旧 CSS/JS。
const assetVersion = (process.env.GITHUB_SHA || Date.now().toString(36)).slice(0, 8)
const assetTag = `?v=${assetVersion}`

const escapeHtml = (value = '') =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')

/* ------------------------------------------------------------------ */

const inline = (value = '') =>
  escapeHtml(value)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')

/** 清掉旧业务示例遗留的组件名，让可见文案聚焦知识点。 */
const clean = (value = '') => {
  const replacements = [
    ['星轨任务台', '练习项目'],
    ['任务台账', '练习清单'],
    ['看板', '列表'],
    ['DemoShell', '示例外壳'],
    ['TaskCard', '卡片组件'],
    ['TaskForm', '表单组件'],
    ['ProductCard', '卡片组件'],
    ['ReactivityLab', '练习组件'],
    ['TemplateLab', '练习组件'],
    ['ComponentLab', '练习组件'],
    ['LifecycleLab', '练习组件'],
    ['PiniaCoreLab', '练习组件'],
    ['PiniaModulesLab', '练习组件'],
    ['RouterBasicsLab', '练习组件'],
    ['RouterGuardsLab', '练习组件'],
    ['VuexCoreLab', '练习组件'],
    ['VuexModulesLab', '练习组件'],
    ['RouterGuardLab', '练习组件']
  ]
  return replacements.reduce((text, [from, to]) => text.split(from).join(to), value)
}

const cleanLesson = (lesson) => ({
  ...lesson,
  title: clean(lesson.title),
  point: clean(lesson.point),
  summary: clean(lesson.summary),
  concepts: lesson.concepts.map((item) => ({
    title: clean(item.title),
    body: clean(item.body)
  })),
  pitfalls: (lesson.pitfalls || []).map(clean),
  practice: {
    ...lesson.practice,
    title: cleanPracticeTitle(lesson.practice?.title)
  }
})

const cleanPracticeTitle = (title = '') => {
  return clean(title)
    .replace(/^练习[:：]\s*/, '')
    .replace(/在模拟器里/g, '')
    .replace(/模拟器/g, '示例')
    .replace(/任务卡/g, '示例卡片')
    .replace(/任务表单/g, '示例表单')
    .replace(/任务对象/g, '示例对象')
    .replace(/任务清单/g, '示例列表')
    .replace(/商品卡/g, '示例卡片')
    .replace(/受保护页面/g, '示例页面')
    .replace(/真实列表页/g, '示例页面')
    .replace(/\s+/g, ' ')
    .trim()
}

// 先抄 → 跑通 → 改坏再修 → 第二遍复写。
// 旧练习文案里引用了已删除的 Lab，这里统一改成基于当前示例的自包含步骤。
const makePractice = (lesson) => {
  const title = cleanPracticeTitle(lesson.practice?.title) || '完成一次最小改动'
  const extraHint = lesson.extras?.length ? '；多文件示例先按页面标题补齐配套文件' : ''

  return {
    title,
    brief: `先把「${lesson.code.label}」原样抄进 starter 跑通，再改一行观察，最后合上页面复写关键段。`,
    steps: [
      `把示例代码原样抄进 starter 的 src/views/Playground.vue${extraHint}，跑通，确认控制台没有报错。`,
      '第一遍不用默写：逐行读注释，改一个变量或条件，观察页面变化，再改回来。',
      `按「${title}」做一个最小改动，再故意改坏一个边界，观察页面或控制台的变化并修回。`
    ],
    checks: [
      `示例能跑通；改动后的行为与本节单点一致：${lesson.point}`,
      '能解释代码里最关键的一行，而不是只背 API 名称。',
      '能说出至少一个常见错误，并解释它为什么会发生。'
    ],
    answer: `标准答案就是上方的完整示例和注释。第一遍可以照着抄；第二遍再合上示例自己写，卡住时只对照关键行。做完后要能复述：${lesson.point}`
  }
}

function groupByPhase(lessons) {
  const groups = []
  for (const lesson of lessons) {
    const title = lesson.phase || '课程'
    let group = groups.find((item) => item.title === title)
    if (!group) {
      group = { title, lessons: [] }
      groups.push(group)
    }
    group.lessons.push(lesson)
  }
  return groups
}

function phaseLabel(course, lesson) {
  return lesson.phase || '课程'
}

function durationLabel(value) {
  const text = String(value ?? '')
  return text.includes('分钟') ? text : `${text} 分钟`
}

export {
  root,
  contentRoot,
  assetsRoot,
  styleRoot,
  styleParts,
  startersRoot,
  siteRoot,
  assetVersion,
  assetTag,
  escapeHtml,
  inline,
  clean,
  cleanLesson,
  cleanPracticeTitle,
  makePractice,
  groupByPhase,
  phaseLabel,
  durationLabel
}
