import test from 'node:test'
import assert from 'node:assert/strict'

import { renderAnswer, safeLinkHref } from '../src/markdown.js'

test('参考式链接与 javascript/data 协议不会生成危险链接', () => {
  const reference = renderAnswer('[点我][x]\n\n[x]: javascript:alert(1)')
  assert.doesNotMatch(reference, /<a\b/)
  assert.doesNotMatch(reference, /javascript:/i)
  assert.match(reference, /点我/)

  const data = renderAnswer('[data](data:text/html,<script>alert(1)</script>)')
  assert.doesNotMatch(data, /<a\b|<script|data:/i)
})

test('原始 HTML 与图片不会注入标签，安全外链保留', () => {
  const html = renderAnswer('<img src=x onerror=alert(1)>')
  assert.doesNotMatch(html, /<img|onerror/i)

  const image = renderAnswer('![alt](https://cdn.example/a.png)')
  assert.doesNotMatch(image, /<img/)
  assert.match(image, /alt/)

  const link = renderAnswer('[文档](https://example.com/a?b=1&c=2)')
  assert.match(link, /<a href="https:\/\/example\.com\/a\?b=1&amp;c=2"[^>]*>文档<\/a>/)
  assert.equal(safeLinkHref('javascript:alert(1)'), '')
  assert.equal(safeLinkHref('https://example.com'), 'https://example.com/')
})

test('正常 Markdown 结构仍然渲染', () => {
  const rendered = renderAnswer('# 标题\n\n- 项一\n- 项二\n\n```js\nconst a = 1\n```')
  assert.match(rendered, /<h1>标题<\/h1>/)
  assert.match(rendered, /<li>项一<\/li>/)
  assert.match(rendered, /language-js/)
})
