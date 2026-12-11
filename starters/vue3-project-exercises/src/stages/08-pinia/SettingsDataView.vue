<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：数据设置：清空集合、历史、设置，理解 $patch 与跨 store。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

import { useCollectionsStore } from '../03-collections/collections.js'
import { useHistoryStore } from '../05-history/history.js'
import { useSettingsStore } from './settings.js'
import { useToast } from '../07-feedback/useToast.js'

const collections = useCollectionsStore()
const history = useHistoryStore()
const settings = useSettingsStore()
const toast = useToast()

function resetAll() {
  if (!window.confirm('清空集合、历史和设置？此操作不可撤销。')) return
  collections.reset()
  history.clear()
  // $patch 一次改多个设置字段；插件会通过 $subscribe 写回 localStorage。
  settings.$patch({ compact: false, timeout: 10000 })
  toast.show('本地数据已重置')
}

/*
 * 练习指导 · 阶段 08（数据设置，已完成）
 *
 * 本文件练什么：一个动作里跨三个 store，并用 confirm 做不可撤销操作的闸门。
 *   输入：无 props；输出：collections.reset()、history.clear()、
 *         settings.$patch({...})，最后 toast 反馈。
 *
 * 为什么按这个顺序：
 *   先重置集合，再清历史（历史里可能引用已删除的 collectionId），
 *   最后改设置；顺序不影响结果，但读代码时应能说出每一步改的是哪份数据。
 *
 * 验收：
 *   - 点“重置本地数据”先弹 confirm；取消则什么都不变；
 *   - 确定后：集合回种子数据（1 个 JSONPlaceholder、2 个请求）、历史清空、
 *     设置回默认，页面计数同步变化；
 *   - 刷新后仍是重置后的状态（插件生效时）。
 *
 * 常见错误：
 *   - 用 window.localStorage.clear() 图省事，清掉本应用之外的键；
 *   - 只清 store 不重置设置，用户以为“恢复出厂”；
 *   - confirm 放在异步之后，用户已经等待一轮才被询问。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/SettingsDataView.vue
 */
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>本地数据</h2>
      <span class="hint">{{ collections.count }} 个集合 · {{ history.count }} 条历史</span>
    </div>

    <p class="hint">
      所有数据保存在 localStorage 键 <code>vue3-api-console-v1</code> 中。
      清空后，集合会恢复为一条 JSONPlaceholder 示例。
    </p>

    <div class="actions">
      <button class="btn danger" type="button" @click="resetAll">重置本地数据</button>
    </div>
  </div>
</template>
