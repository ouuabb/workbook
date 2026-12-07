/**
 * 阶段 05-history · 请求历史
 *
 * 本文件职责：历史 Store：最近 50 条请求记录，按集合清理。
 * 本阶段目标：记录最近请求，支持按方法筛选、重放和清空。
 * 关键知识点：Setup Store、数组上限、query 同步、编程式导航
 * 阅读顺序：history.js → HistoryView.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *
 */

import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../02-workbench/format.js'

/**
 * Setup Store：历史记录是一个有上限的数组。
 * 这里不做网络，只负责保存“已经发生过的请求”，供历史页重放。
 */
export const useHistoryStore = defineStore('history', () => {
  const entries = ref([])
  const count = computed(() => entries.value.length)

  function record(entry) {
    entries.value.unshift({
      id: uid('run'),
      at: new Date().toISOString(),
      status: 0,
      elapsed: 0,
      ...entry,
    })
    // 历史只保留最近 50 条，避免 localStorage 无限增长。
    entries.value = entries.value.slice(0, 50)
  }

  function removeForCollection(collectionId) {
    entries.value = entries.value.filter((entry) => entry.collectionId !== collectionId)
  }

  function clear() {
    entries.value = []
  }

  return { entries, count, record, removeForCollection, clear }
})
