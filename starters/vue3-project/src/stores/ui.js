import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/**
 * 纯界面偏好。
 *
 * 单独拆一个 store，避免页面状态互相污染。
 * 页面通过 storeToRefs 读取时，仍然保持响应性。
 */
export const useUiStore = defineStore('ui', () => {
  const compact = ref(false)
  const showTips = ref(true)

  const density = computed(() => (compact.value ? '紧凑' : '舒适'))

  function toggleCompact() {
    compact.value = !compact.value
  }

  function toggleTips() {
    showTips.value = !showTips.value
  }

  return {
    compact,
    showTips,
    density,
    toggleCompact,
    toggleTips,
  }
})
