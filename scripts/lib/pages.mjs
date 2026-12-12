import { escapeHtml, inline, groupByPhase, phaseLabel, durationLabel } from './shared.mjs'
import { header, footer, pageShell } from './layout.mjs'

function rootPage(courses) {
  const totalLessons = courses.reduce((sum, course) => sum + course.lessons.length, 0)
  const projectLinks = courses.flatMap((course) =>
    [course.projectStarter, course.exerciseStarter]
      .filter(Boolean)
      .map((project) => ({ ...project, course: course.shortTitle || course.title }))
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
    title: 'Vue 双栈练习册 · Vue 2 / Vue 3',
    description:
      'Vue 2 与 Vue 3 各一条学习路径：知识讲解、参考项目、练习项目。Router 与 Pinia 放在完整项目里练，不再单独拆课。',
    css: 'assets/site.css',
    js: 'assets/site.js',
    body: `${header(courses)}
<main id="main">
  <section class="home-hero wrap">
    <p class="eyebrow">VUE 2 / VUE 3 · REFERENCE + EXERCISE</p>
    <h1>两套 Vue，<br><em>各做一套完整项目</em>。</h1>
    <p class="hero-lead">${courses.length} 条学习路径、${totalLessons} 个知识讲解。每门课先看概念和示例，再进参考项目照着抄，最后用练习项目按阶段自己写。</p>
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
      <p class="section-note">只有 Vue 2 和 Vue 3 两条线；Router、Pinia、Vuex 都放进项目，不再单开 tab。</p>
    </div>
    <div class="course-grid">${cards}</div>
    <p class="route-note"><strong>两日冲刺</strong>：Day 1 走 Vue 2 的知识讲解和参考项目；Day 2 走 Vue 3 的知识讲解和参考项目。练习项目按阶段继续，不在两天里硬塞完。</p>
  </section>

  <section class="section wrap" id="start">
    <div class="method-panel">
      <div>
        <p class="eyebrow">HOW IT WORKS</p>
        <h2>不需要先看一整套视频。</h2>
      </div>
      <ol class="method-list">
        <li><span>1</span><div><strong>读概念</strong><p>先看一句话和一段解释，知道这个点在解决什么。</p></div></li>
        <li><span>2</span><div><strong>抄一遍示例</strong><p>把完整代码放进参考项目，跑通，逐行读注释。</p></div></li>
        <li><span>3</span><div><strong>抄完再重写</strong><p>第一遍照着示例抄并跑通；第二遍再关掉页面，凭记忆写核心代码。</p></div></li>
      </ol>
    </div>
    <div class="starter-panel">
      <div>
        <p class="eyebrow">PROJECTS</p>
        <h2>每套技术栈，各一个完整项目。</h2>
        <p>参考项目用来读和抄，练习项目按阶段自己写。Router、Pinia、Vuex 都在项目里，不再单独开项目。</p>
      </div>
      <div class="starter-links">
        ${projectLinks
          .map(
            (project) => `<a class="starter-link" href="${project.path.replace('../', '')}">
          <span>${escapeHtml(project.course)} · ${escapeHtml(project.name)}</span>
          <small>下载 .zip</small>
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
  const exercise = course.exerciseStarter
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
    title: `${course.title} · Vue 双栈练习册`,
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
        ${project ? `<a class="button button--ghost" href="${project.path}">下载参考项目</a>` : ''}
        ${exercise ? `<a class="button button--ghost" href="${exercise.path}">下载练习项目</a>` : ''}
      </div>
    </div>
    <dl class="course-facts">
      <div><dt>知识点</dt><dd>${course.lessons.length} 个</dd></div>
      <div><dt>预计时间</dt><dd>${escapeHtml(course.time || '')}</dd></div>
      <div><dt>难度</dt><dd>${escapeHtml(course.level || '')}</dd></div>
      ${project ? `<div><dt>参考项目</dt><dd><a href="${project.path}">下载完整代码</a></dd></div>` : ''}
      ${exercise ? `<div><dt>练习项目</dt><dd><a href="${exercise.path}">下载 TODO 版</a></dd></div>` : ''}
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
        <h3>项目准备</h3>
        <p>先下载参考项目，安装依赖并跑通；把每节示例抄进对应阶段文件。最后用练习项目按 TODO 重写。</p>
        ${project ? `<a class="text-link" href="${project.path}">下载参考项目 <span aria-hidden="true">↓</span></a>` : ''}
        ${exercise ? `<a class="text-link" href="${exercise.path}">下载练习项目 <span aria-hidden="true">↓</span></a>` : ''}
        <pre class="mini-command"><code>npm install
npm run dev</code></pre>
      </div>
      <div class="aside-card aside-card--muted">
        <p class="eyebrow">RULE</p>
        <p>示例代码就是给你抄的。第一遍原样抄进参考项目跑通，第二遍再关掉页面自己写。</p>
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
            : '先读注释，再抄进参考项目。单文件组件放进对应阶段目录；其他文件按代码标题放进对应目录。'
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
          <li><span>1</span><div><strong>先照着抄</strong><p>${exercise ? '第一遍下载参考项目，把当前阶段文件原样抄进练习版并跑通；第二遍再按 TODO 重写。' : project ? '解压参考项目，安装依赖，确认页面能新增、完成、筛选和切换主题。' : '先运行参考项目，确认开发环境正常。'}</p></div></li>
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
      <div class="aside-card aside-card--muted">
        <p class="eyebrow">REMEMBER</p>
        <p>结课练习不是作品集。它的唯一目标是让你把 ${course.lessons.length} 个知识讲解连起来；做小、做通、能讲清楚。</p>
      </div>
    </aside>
  </div>
</main>
${footer(1)}`
  })
}

function notFoundPage(courses) {
  return pageShell({
    title: '页面不存在 · Vue 双栈练习册',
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

export {
  compactCode,
  codeBlock,
  rootPage,
  coursePage,
  lessonPage,
  practicePage,
  notFoundPage
}
