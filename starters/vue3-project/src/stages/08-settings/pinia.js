/**
 * 阶段 08-settings · 设置与状态持久化
 *
 * 本文件职责：Pinia 插件：创建时恢复快照，$subscribe 时写回 localStorage。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。
 */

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
