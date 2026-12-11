<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. 跨 store 编排放在页面层：一次“重置”要同时动 collections、history、settings 三个 store，
 *    页面负责按顺序调用各自的 action，而不是让某个 store 去 `use` 别的 store 来清空（否则依赖关系会绕成环）。
 * 2. `$patch` 的第二个用途：`settings.$patch({...})` 一次改多个字段。
 *    这里不用 `settings.reset()` 也能达到同样效果——两种情况都读得懂，比只会一种写法重要。
 * 3. “重置”不等于“清空”：collections.reset() 会恢复 JSONPlaceholder 种子数据，history.clear() 才是真清空。
 *    阅读时要注意每个 store 的 action 语义，而不是想当然。
 *
 * 【API 最小用法】
 *   const collections = useCollectionsStore()
 *   const history = useHistoryStore()
 *   const settings = useSettingsStore()
 *   if (!window.confirm('…')) return          // window.confirm 同步返回布尔值
 *   collections.reset(); history.clear(); settings.$patch({ compact: false, timeout: 10000 })
 *   // 模板里直接用 getter：{{ collections.count }}、{{ history.count }}
 *   // Pinia 的 store 在组件模板里是“自动解包”的，不需要 storeToRefs 也能读 state/getter（这里只是为了读，没有解构）。
 *
 * 【在本项目的数据流】
 *   点“重置本地数据” → confirm 确认
 *     → collections.reset()：collections 变回种子集合（col-jsonplaceholder + 两个示例请求）
 *     → history.clear()：历史记录清空（此时集合里没有请求被删，因此不需要 removeForCollection）
 *     → settings.$patch(...)：紧凑模式与超时恢复默认
 *     → 三次 state 变化分别触发 pinia.js 的 $subscribe → 写回同一份 localStorage JSON
 *     → toast.show('本地数据已重置') → ToastHost 显示提示
 *   页面显示的 `{{ collections.count }}` / `{{ history.count }}` 是 getter，重置后立即更新。
 *
 * 【常见错误】
 *   1. 不 confirm 直接重置：这是不可撤销操作（本项目没有“撤销”，只能刷新前从 localStorage 备份恢复）。
 *   2. 以为 `collections.reset()` 会删光集合：它恢复的是种子数据；想真正清空要写新的 action。
 *   3. 重置后不检查当前路由：如果用户正停在 `/collections/col-xxx`，集合已经被换掉，
 *      刷新或再跳转会由 09-router 的守卫拦下来——页面层不需要手动导航。
 *   4. 让 `history` store 去清 `collections`：会形成双向依赖，将来任何一个 store 单独使用都会炸。
 *   5. 模板里写 `{{ collections.$state }}` 调试：会把整个 state 结构暴露出来，正式代码应显示明确字段。
 *   6. 在 localStorage 里手动删键后忘了刷新：Pinia 内存里还是旧数据，$subscribe 下一次变更又把旧数据写回去。
 *      正确姿势是点本页按钮，或删键后刷新页面让插件重新初始化。
 *   7. 以为重置会触发页面整体刷新：不会，Pinia 状态原地更新，页面只重渲染依赖这些状态的部分。
 *   8. 把 localStorage 键名写死在多个文件：本文件模板里是手写的 `vue3-api-console-v1`，
 *      真正的常量在 08-pinia/pinia.js 的 STORAGE_KEY；改键名时两处必须一起改（这是当前实现的耦合点）。
 *
 * 【阅读顺序】
 *   pinia.js（写回机制）→ settings.js（被重置的字段）→ 本文件（三个 store 一起重置）
 *   → 03-collections/collections.js 的 reset()（种子数据从哪来）→ 05-history/history.js 的 clear()
 *   → 09-router/index.js 的 beforeEach（重置后访问旧地址会被拦住）。
 *
 * 【对应 zx 笔记】
 *   - [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 */

import { useCollectionsStore } from '../03-collections/collections.js'
import { useHistoryStore } from '../05-history/history.js'
import { useSettingsStore } from './settings.js'
import { useToast } from '../07-feedback/useToast.js'

// 三个 store 各自独立：页面是唯一知道“重置要动这三块”的地方。
// 注意这里不解构 state——模板里直接读 collections.count 就能保持响应式。
const collections = useCollectionsStore()
const history = useHistoryStore()
const settings = useSettingsStore()
const toast = useToast()

function resetAll() {
  // window.confirm 是同步阻塞的：返回 true 才继续，适合教学演示；真实项目更常用自定义弹窗。
  if (!window.confirm('清空集合、历史和设置？此操作不可撤销。')) return
  // 顺序无关，但要清楚每个 action 的语义：reset 是“恢复默认/种子”，clear 是“清空”。
  collections.reset()
  history.clear()
  // $patch 一次改多个设置字段；插件会通过 $subscribe 写回 localStorage。
  settings.$patch({ compact: false, timeout: 10000 })
  toast.show('本地数据已重置')
}
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>本地数据</h2>
      <!-- 读 getter：count 是 computed，重置后立刻变。 -->
      <span class="hint">{{ collections.count }} 个集合 · {{ history.count }} 条历史</span>
    </div>

    <p class="hint">
      <!-- 键名是手写文本，真正的常量在 pinia.js；改键名时要同步这里。 -->
      所有数据保存在 localStorage 键 <code>vue3-api-console-v1</code> 中。
      清空后，集合会恢复为一条 JSONPlaceholder 示例。
    </p>

    <div class="actions">
      <!-- .danger 只是样式类，语义上仍然是普通 button。 -->
      <button class="btn danger" type="button" @click="resetAll">重置本地数据</button>
    </div>
  </div>
</template>
