import { assetTag, escapeHtml, groupByPhase } from './shared.mjs'

function header(courses, currentCourse = '', depth = 0, currentPage = '') {
  const home = depth ? '../index.html' : 'index.html'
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
      <span class="brand-text"><strong>Vue 双栈练习册</strong><small>参考项目 + 练习项目</small></span>
    </a>
    <nav class="site-nav" aria-label="主导航">
      ${courseLinks}
    </nav>
  </div>
</header>`
}

function footer(depth = 0) {
  const home = depth ? '../index.html' : 'index.html'
  return `<footer class="site-footer">
  <div class="wrap footer-inner">
    <p><a href="${home}">Vue 双栈练习册</a> · 每门课一套参考项目、一套练习项目。</p>
    <p><a href="${home}#start">怎么练</a></p>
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

export { header, footer, pageShell }
