/**
 * 静态站唯一的运行时脚本：复制代码。
 *
 * 不加载框架，也不请求接口；页面内容在构建时已经全部生成。
 */
document.addEventListener('click', async (event) => {
  const button = event.target.closest('[data-copy]')
  if (!button) return

  const source = document.getElementById(button.dataset.copy)
  if (!source) return

  const text = source.innerText
  try {
    await copyText(text)
    button.textContent = '已复制'
    button.classList.add('is-copied')
    window.setTimeout(() => {
      button.textContent = '复制代码'
      button.classList.remove('is-copied')
    }, 1600)
  } catch {
    button.textContent = '复制失败'
    window.setTimeout(() => {
      button.textContent = '复制代码'
    }, 1600)
  }
})

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }

  // file:// 或旧浏览器下，navigator.clipboard 可能不可用。
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  const copied = document.execCommand('copy')
  area.remove()
  if (!copied) throw new Error('copy failed')
}
