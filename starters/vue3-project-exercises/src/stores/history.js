import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { uid } from '../utils/format'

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
