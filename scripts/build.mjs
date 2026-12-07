/**
 * 单点练习册静态站生成器。
 *
 * 设计原则：
 * 1. 课程是数据，页面是模板。以后新增课程，只添加 content/courses/<id>/。
 * 2. 输出纯 HTML，不依赖前端框架，GitHub Pages 直接托管。
 * 3. 页面只放三件核心内容：概念、完整示例、练习；其他信息尽量少。
 */
import { promises as fs } from 'node:fs'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { deflateRawSync } from 'node:zlib'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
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
/* ZIP 打包：只用 Node 内置模块，保证 Windows 与 GitHub Actions 一致。 */
/* ------------------------------------------------------------------ */

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let i = 0; i < 256; i += 1) {
    let value = i
    for (let j = 0; j < 8; j += 1) {
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1
    }
    table[i] = value >>> 0
  }
  return table
})()

function crc32(buffer) {
  let value = 0xffffffff
  for (const byte of buffer) {
    value = CRC_TABLE[(value ^ byte) & 0xff] ^ (value >>> 8)
  }
  return (value ^ 0xffffffff) >>> 0
}

function dosDateTime(date) {
  const value = date instanceof Date && !Number.isNaN(date.getTime()) ? date : new Date()
  const year = Math.max(1980, value.getFullYear())
  return {
    time:
      (value.getHours() << 11) |
      (value.getMinutes() << 5) |
      Math.floor(value.getSeconds() / 2),
    date: ((year - 1980) << 9) | ((value.getMonth() + 1) << 5) | value.getDate()
  }
}

/**
 * 生成单层 ZIP：压缩包里只有一个项目根目录。
 * 条目用 deflate；压缩后反而变大时退回 store，避免无效压缩。
 */
async function writeZip(sourceDir, targetFile) {
  const files = []

  async function walk(dir, relative = '') {
    const entries = await fs.readdir(dir, { withFileTypes: true })
    entries.sort((left, right) => left.name.localeCompare(right.name))

    for (const entry of entries) {
      if (
        entry.name === 'node_modules' ||
        entry.name === 'dist' ||
        entry.name === '.npm-cache' ||
        entry.name === '.git' ||
        entry.name === '.DS_Store' ||
        entry.name.endsWith('.log')
      ) {
        continue
      }

      const full = path.join(dir, entry.name)
      const next = relative ? `${relative}/${entry.name}` : entry.name

      if (entry.isDirectory()) {
        await walk(full, next)
      } else if (entry.isFile()) {
        files.push({ full, name: next })
      }
    }
  }

  await walk(sourceDir)

  const localChunks = []
  const centralChunks = []
  let offset = 0

  for (const file of files) {
    const data = await fs.readFile(file.full)
    const stat = await fs.stat(file.full)
    const compressed = deflateRawSync(data, { level: 9 })
    const useDeflate = compressed.length < data.length
    const body = useDeflate ? compressed : data
    const method = useDeflate ? 8 : 0
    const checksum = crc32(data)
    const { time, date } = dosDateTime(stat.mtime)
    const name = Buffer.from(file.name, 'utf8')

    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50, 0)
    local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6)
    local.writeUInt16LE(method, 8)
    local.writeUInt16LE(time, 10)
    local.writeUInt16LE(date, 12)
    local.writeUInt32LE(checksum, 14)
    local.writeUInt32LE(body.length, 18)
    local.writeUInt32LE(data.length, 22)
    local.writeUInt16LE(name.length, 26)
    local.writeUInt16LE(0, 28)
    localChunks.push(local, name, body)

    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50, 0)
    central.writeUInt16LE(0x0314, 4)
    central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8)
    central.writeUInt16LE(method, 10)
    central.writeUInt16LE(time, 12)
    central.writeUInt16LE(date, 14)
    central.writeUInt32LE(checksum, 16)
    central.writeUInt32LE(body.length, 20)
    central.writeUInt32LE(data.length, 24)
    central.writeUInt16LE(name.length, 28)
    central.writeUInt16LE(0, 30)
    central.writeUInt16LE(0, 32)
    central.writeUInt16LE(0, 34)
    central.writeUInt16LE(0, 36)
    central.writeUInt32LE((0o100644 << 16) >>> 0, 38)
    central.writeUInt32LE(offset, 42)
    centralChunks.push(central, name)

    offset += local.length + name.length + body.length
  }

  const centralSize = centralChunks.reduce((total, chunk) => total + chunk.length, 0)
  const end = Buffer.alloc(22)
  end.writeUInt32LE(0x06054b50, 0)
  end.writeUInt16LE(0, 4)
  end.writeUInt16LE(0, 6)
  end.writeUInt16LE(files.length, 8)
  end.writeUInt16LE(files.length, 10)
  end.writeUInt32LE(centralSize, 12)
  end.writeUInt32LE(offset, 16)
  end.writeUInt16LE(0, 20)

  await fs.writeFile(targetFile, Buffer.concat([...localChunks, ...centralChunks, end]))
}

/** 只做行内代码与粗体的轻量标记，避免把示例文本当 HTML 注入。 */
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


async function loadCourses() {
  const entries = await fs.readdir(contentRoot, { withFileTypes: true })
  const courses = []

  for (const entry of entries) {
    if (!entry.isDirectory()) continue

    const dir = path.join(contentRoot, entry.name)
    const courseFile = path.join(dir, 'course.js')
    const lessonsFile = path.join(dir, 'lessons.js')
    const extrasFile = path.join(dir, 'extras.js')
    const practiceFile = path.join(dir, 'practice.js')
    if (!existsSync(courseFile) || !existsSync(lessonsFile)) continue

    const { default: course } = await import(pathToFileURL(courseFile).href)
    const { lessons: rawLessons } = await import(pathToFileURL(lessonsFile).href)
    const { default: extras = {} } = existsSync(extrasFile)
      ? await import(pathToFileURL(extrasFile).href)
      : { default: {} }
    const { practices = {} } = existsSync(practiceFile)
      ? await import(pathToFileURL(practiceFile).href)
      : { practices: {} }
    const lessons = rawLessons.map((lesson) => {
      const merged = {
        ...cleanLesson(lesson),
        extras: extras[lesson.slug] || []
      }
      // 有逐节练习模板时优先使用它；旧课程没有 practice.js，退回通用三步。
      merged.practice = practices[lesson.slug]
        ? {
            ...lesson.practice,
            ...practices[lesson.slug],
            title: cleanPracticeTitle(practices[lesson.slug].title)
          }
        : makePractice(merged)
      return merged
    })

    if (!course.id || !course.title) throw new Error(`${entry.name}: course.js 缺少 id/title`)
    if (lessons.length === 0) throw new Error(`${entry.name}: lessons.js 为空`)

    const slugs = new Set()
    for (const lesson of lessons) {
      if (!lesson.slug || !lesson.title || !lesson.code?.source) {
        throw new Error(`${entry.name}: 课程缺少 slug/title/code.source`)
      }
      if (slugs.has(lesson.slug)) throw new Error(`${entry.name}: slug 重复: ${lesson.slug}`)
      slugs.add(lesson.slug)
      if (!lesson.code.source.includes('//') && !lesson.code.source.includes('<!--')) {
        throw new Error(`${entry.name}/${lesson.slug}: 示例代码没有注释`)
      }
      for (const extra of lesson.extras) {
        if (!extra.label || !extra.source?.includes('//') && !extra.source?.includes('<!--')) {
          throw new Error(`${entry.name}/${lesson.slug}: 配套文件缺少标题或注释`)
        }
      }
    }

    courses.push({ ...course, lessons })
  }

  courses.sort((a, b) => (a.order || 99) - (b.order || 99))
  return courses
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

function header(courses, currentCourse = '', depth = 0, currentPage = '') {
  const home = depth ? '../index.html' : 'index.html'
  const sources = depth ? '../sources.html' : 'sources.html'
  const courseLinks = courses
    .map((course) => {
      const href = depth ? `../${course.id}/index.html` : `${course.id}/index.html`
      const active = currentCourse === course.id
      return `<a class="site-nav-link${active ? ' is-active' : ''}" href="${href}"${
        active ? ' aria-current="page"' : ''
      }>${escapeHtml(course.shortTitle || course.title)}</a>`
    })
    .join('')

  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="${home}" aria-label="返回练习册首页">
      <span class="brand-mark">V</span>
      <span class="brand-text"><strong>单点练习册</strong><small>一次只学一个点</small></span>
    </a>
    <nav class="site-nav" aria-label="主导航">
      ${courseLinks}
      <a class="site-nav-link${currentPage === 'sources' ? ' is-active' : ''}" href="${sources}"${
        currentPage === 'sources' ? ' aria-current="page"' : ''
      }>源码</a>
    </nav>
  </div>
</header>`
}

function footer(depth = 0) {
  const home = depth ? '../index.html' : 'index.html'
  const sources = depth ? '../sources.html' : 'sources.html'
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <p><a href="${home}">单点练习册</a> · 先理解概念，再亲手写一遍。</p>
    <p><a href="${sources}">原始练习源码</a> · <a href="${home}#start">本地练习</a></p>
  </div>
</footer>`
}

function pageShell({ title, description, css, js, body, courseClass = '', depth = 0 }) {
  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escapeHtml(description)}">
  <meta name="theme-color" content="#f3f0e7">
  <title>${escapeHtml(title)}</title>
  <link rel="stylesheet" href="${css}${assetTag}">
</head>
<body class="${courseClass}">
  <a class="skip-link" href="#main">跳到正文</a>
  ${body}
  <script src="${js}${assetTag}" defer></script>
</body>
</html>`
}

function rootPage(courses) {
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  const starterCourses = courses.filter(
    (course, index) => courses.findIndex((item) => item.starter?.path === course.starter?.path) === index
  )
  const cards = courses
    .map(
      (course) => `<a class="course-card course-card--${course.accent || 'green'}" href="${course.id}/index.html">
      <div class="course-card-top"><span>课程 ${String(course.order || 1).padStart(2, '0')}</span><span>${course.lessons.length} 节</span></div>
      <h2>${escapeHtml(course.title)}</h2>
      <p class="course-card-subtitle">${escapeHtml(course.subtitle)}</p>
      <p>${escapeHtml(course.description)}</p>
      <div class="course-card-meta"><span>${escapeHtml(course.level || '')}</span><span>${escapeHtml(course.time || '')}</span></div>
      <span class="course-card-link">进入课程 <span aria-hidden="true">→</span></span>
    </a>`
    )
    .join('')

  return pageShell({
    title: '单点练习册 · Vue 2 / Vue 3 / Router / Pinia 代码练习',
    description:
      '把 Vue 2、Vue 3、Vue Router 与 Pinia 拆成单点练习：每节只讲一个概念，配完整带注释示例和一套可以照做的练习。',
    css: 'assets/site.css',
    js: 'assets/site.js',
    body: `${header(courses)}
<main id="main">
  <section class="home-hero wrap">
    <p class="eyebrow">CODE PRACTICE · ONE POINT AT A TIME</p>
    <h1>把 Vue 拆成<br><em>一个一个点</em>来练。</h1>
    <p class="hero-lead">${totalLessons} 个知识点，${courses.length} 条练习路径。每节只保留概念、完整示例代码和一套精简练习；第一遍照着抄、跑通，第二遍再关掉页面自己写。</p>
    <div class="hero-actions">
      <a class="button button--primary" href="${courses[0].id}/index.html">从 ${escapeHtml(courses[0].shortTitle || courses[0].title)} 开始</a>
      <a class="button button--ghost" href="#courses">查看全部课程</a>
    </div>
  </section>

  <section class="section wrap" id="courses">
    <div class="section-heading">
      <div>
        <p class="eyebrow">COURSES</p>
        <h2>选择一条练习路径</h2>
      </div>
      <p class="section-note">Vue 3 只讲核心；Router 与 Pinia 各自独立，练完再用到项目里。</p>
    </div>
    <div class="course-grid">${cards}</div>
    <p class="route-note"><strong>两日冲刺</strong>：Day 1 完成 Vue 2 的 ${courses.find((course) => course.id === 'vue2')?.lessons.length || 17} 个单点；Day 2 完成 Vue 3 的 ${courses.find((course) => course.id === 'vue3')?.lessons.length || 19} 个单点。Router 与 Pinia 各用约 3 小时单独练，不挤进两天主线。</p>
  </section>

  <section class="section wrap" id="start">
    <div class="method-panel">
      <div>
        <p class="eyebrow">HOW IT WORKS</p>
        <h2>不需要先看一整套视频。</h2>
      </div>
      <ol class="method-list">
        <li><span>1</span><div><strong>读概念</strong><p>先看一句话和一段解释，知道这个点在解决什么。</p></div></li>
        <li><span>2</span><div><strong>抄一遍示例</strong><p>把完整代码放进本地 starter，跑通，逐行读注释。</p></div></li>
        <li><span>3</span><div><strong>抄完再重写</strong><p>第一遍照着示例抄并跑通；第二遍再关掉页面，凭记忆写核心代码。</p></div></li>
      </ol>
    </div>
    <div class="starter-panel">
      <div>
        <p class="eyebrow">LOCAL STARTER</p>
        <h2>本地只开一个空项目。</h2>
        <p>Vue 2 与 Vue 3 各有一个最小 starter。Router 和 Pinia 直接复用 Vue 3 starter，不再重复搭脚手架。</p>
      </div>
      <div class="starter-links">
        ${starterCourses
          .map(
            (course) => `<a class="starter-link" href="${course.starter.path.replace(/^\.\.\//, '')}">
          <span>${escapeHtml(course.starter.name)}</span>
          <small>下载 .zip · 约 10 KB</small>
        </a>`
          )
          .join('')}
      </div>
    </div>
  </section>
</main>
${footer(0)}`
  })
}

function coursePage(course, courses) {
  const project = course.projectStarter
  const groups = groupByPhase(course.lessons)
  const lessons = groups
    .map(
      (group) => `<section class="phase-block" aria-labelledby="phase-${encodeURIComponent(group.title)}">
      <div class="phase-heading">
        <div><p class="eyebrow">${escapeHtml(group.title)}</p><h2 id="phase-${encodeURIComponent(group.title)}">${escapeHtml(group.title)}</h2></div>
        <span>${group.lessons.length} 节</span>
      </div>
      <ol class="lesson-list">
        ${group.lessons
          .map(
            (lesson) => `<li>
          <a class="lesson-row" href="${lesson.slug}.html">
            <span class="lesson-number">${escapeHtml(lesson.chapter)}</span>
            <span class="lesson-main">
              <strong>${escapeHtml(lesson.title)}</strong>
              <span>${escapeHtml(lesson.point)}</span>
            </span>
            <span class="lesson-duration">${durationLabel(lesson.duration)}</span>
            <span class="lesson-arrow" aria-hidden="true">→</span>
          </a>
        </li>`
          )
          .join('')}
      </ol>
    </section>`
    )
    .join('')

  return pageShell({
    title: `${course.title} · 单点练习册`,
    description: course.description,
    css: '../assets/site.css',
    js: '../assets/site.js',
    courseClass: `course-${course.id}`,
    depth: 1,
    body: `${header(courses, course.id, 1)}
<main id="main">
  <section class="course-hero wrap course-hero--${course.accent || 'green'}">
    <div class="course-hero-copy">
      <p class="eyebrow">${escapeHtml(course.subtitle)}</p>
      <h1>${escapeHtml(course.title)}</h1>
      <p>${escapeHtml(course.description)}</p>
      <div class="hero-actions">
        <a class="button button--primary" href="${course.start}.html">开始第 01 节</a>
        <a class="button button--ghost" href="practice.html">结课练习</a>
        ${project ? `<a class="button button--ghost" href="${project.path}">下载综合项目</a>` : ''}
      </div>
    </div>
    <dl class="course-facts">
      <div><dt>知识点</dt><dd>${course.lessons.length} 个</dd></div>
      <div><dt>预计时间</dt><dd>${escapeHtml(course.time || '')}</dd></div>
      <div><dt>难度</dt><dd>${escapeHtml(course.level || '')}</dd></div>
      <div><dt>本地项目</dt><dd><a href="${course.starter.path}">下载 starter</a></dd></div>
      ${project ? `<div><dt>综合项目</dt><dd><a href="${project.path}">下载完整项目</a></dd></div>` : ''}
    </dl>
  </section>

  <div class="wrap course-layout">
    <section class="course-main" aria-label="课程目录">
      <div class="course-intro">
        <p class="eyebrow">ORDER</p>
        <h2>按顺序练，不跳步。</h2>
        <p>每个点只依赖前面已经出现的内容。每节 25–45 分钟，建议一次只做一节；做完再进入下一节。</p>
      </div>
      ${lessons}
      <a class="final-card" href="practice.html">
        <span class="eyebrow">FINAL PRACTICE</span>
        <h2>${escapeHtml(course.finalProject.title)}</h2>
        <p>${escapeHtml(course.finalProject.brief)}</p>
        <span class="course-card-link">查看结课练习 <span aria-hidden="true">→</span></span>
      </a>
    </section>
    <aside class="course-aside">
      <div class="aside-card">
        <p class="eyebrow">BEFORE YOU START</p>
        <h3>本地准备</h3>
        <p>下载 starter，安装依赖，把每节代码放进 <code>src/views/Playground.vue</code>。项目里的路由已经指到它。</p>
        <a class="text-link" href="${course.starter.path}">下载 ${escapeHtml(course.starter.name)} <span aria-hidden="true">↓</span></a>
        <pre class="mini-command"><code>Expand-Archive .\\${path.basename(course.starter.path)} -DestinationPath ${course.starter.dir || (course.id === 'vue2' ? 'vue2' : 'vue3')}
cd ${course.starter.dir || (course.id === 'vue2' ? 'vue2' : 'vue3')}
npm install
npm run dev</code></pre>
      </div>
      <div class="aside-card aside-card--muted">
        <p class="eyebrow">RULE</p>
        <p>示例代码就是给你抄的。第一遍原样抄进 starter 跑通，第二遍再关掉页面自己写。</p>
      </div>
    </aside>
  </div>
</main>
${footer(1)}`
  })
}

function lessonSidebar(course, currentSlug) {
  const groups = groupByPhase(course.lessons)
  return `<aside class="course-rail" aria-label="本课目录">
  <div class="rail-inner">
    <a class="rail-back" href="index.html">← ${escapeHtml(course.shortTitle || course.title)} 目录</a>
    ${groups
      .map(
        (group) => `<div class="rail-group">
      <p class="rail-title">${escapeHtml(group.title)}</p>
      ${group.lessons
        .map(
          (lesson) => `<a class="rail-link${lesson.slug === currentSlug ? ' is-current' : ''}" href="${lesson.slug}.html"${
            lesson.slug === currentSlug ? ' aria-current="page"' : ''
          }><span>${escapeHtml(lesson.chapter)}</span>${escapeHtml(lesson.title)}</a>`
        )
        .join('')}
    </div>`
      )
      .join('')}
    <a class="rail-practice" href="practice.html">结课练习 <span aria-hidden="true">→</span></a>
  </div>
</aside>`
}

/**
 * 展示代码时压掉多余空行：只保留段落之间的一行空白。
 * 不改源文件，复制按钮拿到的也是压缩后的文本。
 */
function compactCode(source = '') {
  const lines = String(source).replace(/\r\n/g, '\n').split('\n')
  const result = []

  for (const raw of lines) {
    const line = raw.replace(/[ \t]+$/, '')
    if (!line.trim()) {
      if (result.length && result[result.length - 1].trim()) result.push('')
      continue
    }
    result.push(line)
  }

  while (result[0] === '') result.shift()
  while (result[result.length - 1] === '') result.pop()
  return result.join('\n')
}

function codeBlock(file, id) {
  const source = compactCode(file.source)
  const lines = source
    .split('\n')
    .map((line) => {
      // 练习模板里的 TODO 是最重要的阅读锚点，单独高亮。
      const isTodo = /\bTODO\b/.test(line)
      const trimmed = line.trim()
      const isComment = /^(\/\/|\/\*|\*|<!--|-->)/.test(trimmed)
      const classes = ['code-line', isComment && 'is-comment', isTodo && 'is-todo']
        .filter(Boolean)
        .join(' ')
      return `<span class="${classes}">${escapeHtml(line) || ' '}</span>`
    })
    .join('\n')

  return `<div class="code-box">
  <div class="code-head">
    <span class="code-file">${escapeHtml(file.label)}</span>
    <span class="code-lang">${escapeHtml(file.lang || 'vue')}</span>
    <button class="copy-button" type="button" data-copy="${id}" aria-label="复制示例代码">复制代码</button>
  </div>
  <pre class="code-pre" id="${id}" tabindex="0"><code>${lines}</code></pre>
</div>`
}

function lessonPage(course, courses, lesson) {
  const index = course.lessons.findIndex((item) => item.slug === lesson.slug)
  const previous = course.lessons[index - 1]
  const next = course.lessons[index + 1]
  const practiceTitle = lesson.practice.title
  const practiceSteps = lesson.practice.steps
    .map(
      (step, index) =>
        `<li><span>${index + 1}</span><div><strong>${
          ['原样抄', '改一处观察', '改坏再修'][index] || '练习'
        }</strong><p>${inline(step)}</p></div></li>`
    )
    .join('')
  const practiceChecks = lesson.practice.checks
    .map((check) => `<li>${inline(check)}</li>`)
    .join('')
  const practiceTemplate = lesson.practice.scaffold
    ? `<div class="practice-template">
          <div class="practice-template-head">
            <div class="practice-template-top">
              <span class="practice-chip">闪卡练习</span>
              <span class="practice-hint">复制后只改 TODO</span>
            </div>
            <h3>${inline(practiceTitle)}</h3>
            <p>${inline(lesson.practice.focus || '只补标了 TODO 的关键部分。')}</p>
          </div>
          ${codeBlock(lesson.practice.scaffold, `practice-${lesson.slug}`)}
        </div>`
    : ''
  const pitfalls = (lesson.pitfalls || [])
    .slice(0, 2)
    .map((item) => `<li>${inline(item)}</li>`)
    .join('')

  const pager = `<nav class="pager" aria-label="课程翻页">
    ${
      previous
        ? `<a class="pager-link pager-link--prev" href="${previous.slug}.html"><span>上一节</span><strong>${escapeHtml(previous.title)}</strong></a>`
        : '<span class="pager-link is-disabled"></span>'
    }
    ${
      next
        ? `<a class="pager-link pager-link--next" href="${next.slug}.html"><span>下一节</span><strong>${escapeHtml(next.title)}</strong></a>`
        : '<a class="pager-link pager-link--next" href="practice.html"><span>下一步</span><strong>做结课练习</strong></a>'
    }
  </nav>`

  return pageShell({
    title: `${lesson.title} · ${course.shortTitle || course.title}`,
    description: `${lesson.point} ${lesson.summary}`,
    css: '../assets/site.css',
    js: '../assets/site.js',
    courseClass: `course-${course.id}`,
    depth: 1,
    body: `${header(courses, course.id, 1)}
<main id="main">
  <div class="lesson-wrap wrap">
    ${lessonSidebar(course, lesson.slug)}
    <article class="lesson">
      <nav class="breadcrumbs" aria-label="面包屑">
        <a href="../index.html">练习册</a><span>/</span><a href="index.html">${escapeHtml(course.shortTitle || course.title)}</a><span>/</span><span>${escapeHtml(lesson.chapter)}</span>
      </nav>

      <header class="lesson-header">
        <div class="lesson-kicker">
          <span class="tag">第 ${escapeHtml(lesson.chapter)} 节</span>
          <span>${escapeHtml(phaseLabel(course, lesson))}</span>
          <span>${durationLabel(lesson.duration)}</span>
          <span class="lesson-position">${String(index + 1).padStart(2, '0')} / ${String(course.lessons.length).padStart(2, '0')}</span>
        </div>
        <h1>${escapeHtml(lesson.title)}</h1>
        <p class="lesson-subtitle">${escapeHtml(lesson.subtitle)}</p>
        <p class="one-point"><span>一句话</span>${inline(lesson.point)}</p>
        ${
          lesson.reference
            ? `<p class="lesson-reference">对应文档：<a href="${escapeHtml(lesson.reference.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(lesson.reference.label)} <span aria-hidden="true">↗</span></a></p>`
            : ''
        }
      </header>

      <section class="lesson-section" id="concept">
        <div class="section-label"><span>01</span><h2>概念</h2></div>
        <p class="lesson-lead">${inline(lesson.summary)}</p>
        ${lesson.concepts
          .map(
            (concept) => `<div class="concept-block">
          <h3>${inline(concept.title)}</h3>
          <p>${inline(concept.body)}</p>
        </div>`
          )
          .join('')}
      </section>

      <section class="lesson-section" id="code">
        <div class="section-label"><span>02</span><h2>完整示例</h2></div>
        <p class="section-hint">${
          lesson.extras.length
            ? '这是多文件示例。先把主文件放进项目，再按下方标题补齐配套文件；所有路径都相对于项目 <code>src/</code>。'
            : '先读注释，再抄进本地项目。单文件组件放进 <code>src/views/Playground.vue</code>；其他文件按代码标题放进对应目录。'
        }</p>
        ${codeBlock(lesson.code, `code-${lesson.slug}`)}
        ${
          lesson.extras.length
            ? `<div class="extra-files">
          <h3>配套文件</h3>
          <p>这些文件不是可选项：主文件里的 import 指向它们。</p>
          ${lesson.extras
            .map(
              (extra, index) => `<div class="extra-code">
            ${codeBlock(extra, `code-${lesson.slug}-extra-${index}`)}
          </div>`
            )
            .join('')}
        </div>`
            : ''
        }
      </section>

      <section class="lesson-section" id="practice">
        <div class="section-label"><span>03</span><h2>动手练习</h2></div>
        <div class="practice-box">
          ${practiceTemplate ? '' : `<p class="practice-title">${inline(practiceTitle)}</p>`}
          ${practiceTemplate}
          <ol class="practice-steps">${practiceSteps}</ol>
        </div>
        <div class="self-check">
          <h3>做完自检</h3>
          <ul class="check-list">${practiceChecks}</ul>
        </div>
        <details class="answer">
          <summary>参考答案</summary>
          <p>${inline(lesson.practice.answer)}</p>
        </details>
      </section>

      ${
        pitfalls
          ? `<section class="lesson-section" id="pitfalls">
        <div class="section-label"><span>04</span><h2>常见错误</h2></div>
        <ul class="pitfall-list">${pitfalls}</ul>
      </section>`
          : ''
      }

      ${pager}
    </article>
  </div>
</main>
${footer(1)}`
  })
}

function practicePage(course, courses) {
  const project = course.projectStarter
  const exercise = course.exerciseStarter
  const requirements = course.finalProject.requirements.map((item) => `<li>${inline(item)}</li>`).join('')
  const checks = course.finalProject.checks.map((item) => `<li>${inline(item)}</li>`).join('')
  const stages = (course.finalProject.stages || [])
    .map(
      (stage, index) => `<li>
        <span>${String(index + 1).padStart(2, '0')}</span>
        <div>
          <strong>${escapeHtml(stage.title)}</strong>
          <p>${inline(stage.scenario)}</p>
          <ul class="stage-tasks">${stage.tasks.map((task) => `<li>${inline(task)}</li>`).join('')}</ul>
          <p class="stage-cover">覆盖：${stage.covers.map((item) => escapeHtml(item)).join(' · ')}</p>
        </div>
      </li>`
    )
    .join('')
  const projectButton = project
    ? `<a class="button button--ghost" href="${project.path}">下载参考版</a>`
    : ''
  const exerciseButton = exercise
    ? `<a class="button button--primary" href="${exercise.path}">下载练习版</a>`
    : ''
  const starterButton = `<a class="button button--ghost" href="${course.starter.path}">下载单点 starter</a>`
  const projectAside = project
    ? `<div class="aside-card">
        <p class="eyebrow">REFERENCE</p>
        <h3>${escapeHtml(project.name)}</h3>
        <p>完整参考实现。第一遍直接照着抄并跑通；第二遍再合上参考自己写。解压后运行 <code>${escapeHtml(project.command)}</code>。</p>
        <a class="text-link" href="${project.path}">下载参考版 <span aria-hidden="true">↓</span></a>
      </div>`
    : ''
  const exerciseAside = exercise
    ? `<div class="aside-card aside-card--accent">
        <p class="eyebrow">EXERCISE</p>
        <h3>${escapeHtml(exercise.name)}</h3>
        <p>结构、模板和样式已给出；状态、事件、生命周期、插槽与整合逻辑留成 TODO。解压后运行 <code>${escapeHtml(exercise.command)}</code>。</p>
        <a class="text-link" href="${exercise.path}">下载练习版 <span aria-hidden="true">↓</span></a>
      </div>`
    : ''

  return pageShell({
    title: `${course.finalProject.title} · ${course.title}`,
    description: `${course.finalProject.brief} 这是 ${course.title} 的结课练习。`,
    css: '../assets/site.css',
    js: '../assets/site.js',
    courseClass: `course-${course.id}`,
    depth: 1,
    body: `${header(courses, course.id, 1)}
<main id="main">
  <section class="practice-hero wrap">
    <p class="eyebrow">FINAL PRACTICE · ${escapeHtml(course.shortTitle || course.title)}</p>
    <h1>${escapeHtml(course.finalProject.title)}</h1>
    <p>${inline(course.finalProject.brief)}</p>
    <div class="hero-actions">
      ${exerciseButton}
      ${projectButton}
      ${starterButton}
      <a class="button button--ghost" href="index.html">回到课程目录</a>
    </div>
  </section>
  <div class="wrap practice-layout">
    <article class="practice-sheet">
      <section>
        <div class="section-label"><span>01</span><h2>做什么</h2></div>
        <p>${exercise ? '第一遍先下载参考版，照着抄当前阶段并跑通；第二遍再用练习版按 TODO 重写。练习版已经给出文件结构、模板和样式，但状态、事件和整合逻辑需要自己写。' : project ? '先运行综合项目，再按阶段改造。它已经包含可操作的页面和数据流，不需要从空文件开始。' : '从空项目开始，用这一门课学到的知识做一个三页小应用。'}不要加登录、后台、权限、图表；只把知识点串起来。</p>
        <ol class="requirements">${requirements}</ol>
      </section>
      <section>
        <div class="section-label"><span>02</span><h2>怎么练</h2></div>
        <ol class="practice-steps practice-steps--large">
          <li><span>1</span><div><strong>先照着抄</strong><p>${exercise ? '第一遍下载参考版，把当前阶段文件原样抄进练习版并跑通；第二遍再按 TODO 重写。' : project ? '解压综合项目，安装依赖，确认页面能新增、完成、筛选和切换主题。' : '先运行 starter，确认开发环境正常。'}</p></div></li>
          <li><span>2</span><div><strong>抄完再重写</strong><p>第一遍照着参考实现抄并跑通；第二遍合上参考，按任务独立写一遍，再对照差异。</p></div></li>
          <li><span>3</span><div><strong>自己验收</strong><p>按下面的标准逐条走一遍，把不能解释的地方补回课程。</p></div></li>
        </ol>
      </section>
      ${stages ? `<section>
        <div class="section-label"><span>03</span><h2>项目分阶段</h2></div>
        <ol class="practice-steps practice-steps--large practice-stages">${stages}</ol>
      </section>` : ''}
      <section>
        <div class="section-label"><span>${stages ? '04' : '03'}</span><h2>验收标准</h2></div>
        <ul class="check-list check-list--roomy">${checks}</ul>
      </section>
    </article>
    <aside class="course-aside">
      ${exerciseAside}
      ${projectAside}
      <div class="aside-card">
        <p class="eyebrow">STARTER</p>
        <h3>${escapeHtml(course.starter.name)}</h3>
        <p>已经配好依赖和入口。把单点练习代码放进 <code>src/views/Playground.vue</code>，或按需新增文件。</p>
        <a class="text-link" href="${course.starter.path}">下载 starter <span aria-hidden="true">↓</span></a>
      </div>
      <div class="aside-card aside-card--muted">
        <p class="eyebrow">REMEMBER</p>
        <p>结课练习不是作品集。它的唯一目标是让你把 ${course.lessons.length} 个单点连起来；做小、做通、能讲清楚。</p>
      </div>
    </aside>
  </div>
</main>
${footer(1)}`
  })
}

function sourcePage(courses, sources) {
  const indexedSources = sources.map((file, index) => ({
    ...file,
    anchor: `source-file-${index}`
  }))
  const groups = []
  for (const file of indexedSources) {
    let group = groups.find((item) => item.title === file.group)
    if (!group) {
      group = { title: file.group, files: [] }
      groups.push(group)
    }
    group.files.push(file)
  }

  const nav = groups
    .map(
      (group) =>
        `<a href="#source-${encodeURIComponent(group.title)}">${escapeHtml(group.title)} <span>${group.files.length}</span></a>`
    )
    .join('')

  const sections = groups
    .map(
      (group) => `<section class="source-group" id="source-${encodeURIComponent(group.title)}">
      <div class="source-group-head">
        <p class="eyebrow">ORIGINAL SOURCE</p>
        <h2>${escapeHtml(group.title)}</h2>
        <span>${group.files.length} 个文件</span>
      </div>
      ${group.files
        .map(
          (file) =>
            `<div class="source-file" id="${file.anchor}">${codeBlock(file, `${file.anchor}-code`)}</div>`
        )
        .join('')}
    </section>`
    )
    .join('')

  return pageShell({
    title: '重构前原始练习源码 · 单点练习册',
    description: '重构前 Vue 3 原始练习的完整源码与注释；Router/Pinia 部分已拆成独立课程，这里仅作历史对照。',
    css: 'assets/site.css',
    js: 'assets/site.js',
    depth: 0,
    body: `${header(courses, '', 0, 'sources')}
<main id="main">
  <section class="source-hero wrap">
    <p class="eyebrow">SOURCE APPENDIX</p>
    <h1>重构前原始练习源码</h1>
    <p class="hero-lead">${sources.length} 个文件，来自重构前的 Vue 3 练习。Router 与 Pinia 示例已经拆成独立课程，这里作为历史参考保留全部代码和注释，方便对照、搜索和复盘。</p>
    <div class="source-nav">${nav}</div>
  </section>
  <div class="wrap source-layout">
    <aside class="source-aside">
      <p class="eyebrow">FILES</p>
      <ol>${indexedSources
        .map(
          (file) =>
            `<li><a href="#${file.anchor}">${escapeHtml(file.label)}</a></li>`
        )
        .join('')}</ol>
    </aside>
    <div class="source-main">${sections}</div>
  </div>
</main>
${footer(0)}`
  })
}

function notFoundPage(courses) {
  return pageShell({
    title: '页面不存在 · 单点练习册',
    description: '这个页面不存在。',
    css: 'assets/site.css',
    js: 'assets/site.js',
    body: `${header(courses)}
<main id="main" class="wrap not-found">
  <p class="eyebrow">404</p>
  <h1>这一页没有知识点。</h1>
  <p>链接可能写错了。回到练习册，从课程目录重新进入。</p>
  <a class="button button--primary" href="index.html">回到首页</a>
</main>
${footer(0)}`
  })
}

async function build() {
  const courses = await loadCourses()
  const sourcesFile = path.join(contentRoot, 'vue3', 'sources.js')
  const { sources = [] } = existsSync(sourcesFile)
    ? await import(pathToFileURL(sourcesFile).href)
    : { sources: [] }
  await fs.rm(siteRoot, { recursive: true, force: true })
  await fs.mkdir(siteRoot, { recursive: true })

  await fs.mkdir(path.join(siteRoot, 'assets'), { recursive: true })
  const styles = await Promise.all(
    styleParts.map((name) => fs.readFile(path.join(styleRoot, name), 'utf8'))
  )
  await fs.writeFile(path.join(siteRoot, 'assets', 'site.css'), styles.join('\n'), 'utf8')
  await fs.copyFile(path.join(assetsRoot, 'site.js'), path.join(siteRoot, 'assets', 'site.js'))

  if (existsSync(startersRoot)) {
    await fs.cp(startersRoot, path.join(siteRoot, 'starters'), {
      recursive: true,
      filter: (source) => !source.includes('node_modules')
    })

    for (const course of courses) {
      const starterDir = path.join(startersRoot, course.id)
      if (!existsSync(starterDir)) continue
      const archive = path.join(siteRoot, 'starters', `${course.id}-starter.zip`)
      try {
        await writeZip(starterDir, archive)
      } catch (error) {
        throw new Error(`打包 ${course.id} starter 失败: ${error.message}`)
      }
    }

    // 综合项目与练习版独立于单点 starter，按目录去重后一起打包。
    const projectDirs = new Set([
      ...courses.map((course) => course.projectStarter?.dir).filter(Boolean),
      ...courses.map((course) => course.exerciseStarter?.dir).filter(Boolean)
    ])

    for (const dir of projectDirs) {
      const starterDir = path.join(startersRoot, dir)
      if (!existsSync(starterDir)) continue
      const archive = path.join(siteRoot, 'starters', `${dir}-starter.zip`)
      try {
        await writeZip(starterDir, archive)
      } catch (error) {
        throw new Error(`打包 ${dir} starter 失败: ${error.message}`)
      }
    }
  }

  await fs.writeFile(path.join(siteRoot, 'index.html'), rootPage(courses), 'utf8')
  await fs.writeFile(path.join(siteRoot, 'sources.html'), sourcePage(courses, sources), 'utf8')
  await fs.writeFile(path.join(siteRoot, '404.html'), notFoundPage(courses), 'utf8')
  await fs.writeFile(path.join(siteRoot, '.nojekyll'), '', 'utf8')

  for (const course of courses) {
    const courseDir = path.join(siteRoot, course.id)
    await fs.mkdir(courseDir, { recursive: true })
    await fs.writeFile(path.join(courseDir, 'index.html'), coursePage(course, courses), 'utf8')
    await fs.writeFile(path.join(courseDir, 'practice.html'), practicePage(course, courses), 'utf8')

    for (const lesson of course.lessons) {
      await fs.writeFile(
        path.join(courseDir, `${lesson.slug}.html`),
        lessonPage(course, courses, lesson),
        'utf8'
      )
    }
  }

  await verifyLinks(siteRoot)

  const lessonCount = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  console.log(`构建完成：${courses.length} 门课程，${lessonCount} 个知识点`)
  console.log(`输出目录：${path.relative(root, siteRoot)}`)
}

async function verifyLinks(dir) {
  const files = []
  async function walk(current) {
    const entries = await fs.readdir(current, { withFileTypes: true })
    for (const entry of entries) {
      const full = path.join(current, entry.name)
      if (entry.isDirectory()) await walk(full)
      else if (entry.name.endsWith('.html')) files.push(full)
    }
  }
  await walk(dir)

  const missing = []
  for (const file of files) {
    const html = await fs.readFile(file, 'utf8')
    const links = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((match) => match[1])
    for (const link of links) {
      // starter 的 index.html 使用 Vite 的 /src/main.js；它不是站内页面，跳过。
      if (/^(?:https?:|mailto:|#|data:|\/)/.test(link)) continue
      const cleanLink = link.split('#')[0].split('?')[0]
      if (!cleanLink) continue
      const target = path.resolve(path.dirname(file), cleanLink)
      if (!existsSync(target)) {
        missing.push(`${path.relative(dir, file)} -> ${link}`)
      }
    }
  }

  if (missing.length) {
    throw new Error(`有 ${missing.length} 个本地链接找不到目标：\n${missing.join('\n')}`)
  }
}

build().catch((error) => {
  console.error(error)
  process.exitCode = 1
})
