import { assetTag, escapeHtml, groupByPhase } from './shared.mjs'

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

export { header, footer, pageShell }
