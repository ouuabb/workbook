import { createPinia } from 'pinia'

const STORAGE_KEY = 'vue3-api-console-v1'

function readAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

function writeAll(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // 隐私模式或容量已满时不打断练习。
  }
}

export const pinia = createPinia()

/**
 * 持久化插件：
 * 1. store 创建时，先从 localStorage 恢复同 id 的快照；
 * 2. 之后用 $subscribe 监听变化，节流前只做最简单的同步写入。
 *
 * 这是教学项目，所以持久化逻辑故意写得很直白；
 * 真实项目还要考虑版本号、迁移和防抖。
 */
pinia.use(({ store }) => {
  const saved = readAll()[store.$id]
  if (saved) store.$patch(saved)

  store.$subscribe(
    (_mutation, state) => {
      const next = readAll()
      next[store.$id] = JSON.parse(JSON.stringify(state))
      writeAll(next)
    },
    { detached: true },
  )
})
