import './style.css'
import { getSeason } from './season.js'

const monthOptions = Array.from(
  { length: 12 },
  (_, index) => `<option value="${index + 1}">${index + 1} 月</option>`,
).join('')

document.querySelector('#app').innerHTML = `
  <main class="page">
    <header class="page-header">
      <p class="eyebrow">JavaScript 单点练习 · 01</p>
      <h1>switch 的使用</h1>
      <p class="lead">在 <code>src/season.js</code> 中完成 <code>getSeason(month)</code>，让月份返回对应的季节。</p>
    </header>
    <section class="panel" aria-labelledby="month-label">
      <label id="month-label" for="month">月份</label>
      <select id="month">${monthOptions}</select>
      <p class="result">结果：<strong id="result">…</strong></p>
    </section>
    <p class="hint">完成后按练习 README 在页面验证结果，再在仓库根目录运行 <code>npm run verify</code>。</p>
  </main>
`

const month = document.querySelector('#month')
const result = document.querySelector('#result')

function render() {
  result.textContent = getSeason(Number(month.value))
}

month.addEventListener('change', render)
render()
