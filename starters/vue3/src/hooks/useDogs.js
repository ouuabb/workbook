import { onUnmounted, ref } from 'vue'

/**
 * 练习用 hook：请求一组狗图片。
 *
 * 只保留练习需要的三个状态：数据、加载、错误。
 * 页面卸载时 AbortController 会取消请求。
 */
export default function useDogs() {
  const dogList = ref([])
  const loading = ref(false)
  const error = ref('')
  let controller = null

  async function load() {
    controller?.abort()
    controller = new AbortController()
    loading.value = true
    error.value = ''
    try {
      const response = await fetch('https://dog.ceo/api/breeds/image/random/3', {
        signal: controller.signal
      })
      if (!response.ok) throw new Error(`请求失败：${response.status}`)
      const data = await response.json()
      dogList.value = data.message
    } catch (reason) {
      if (reason.name !== 'AbortError') error.value = reason.message
    } finally {
      loading.value = false
    }
  }

  onUnmounted(() => controller?.abort())

  load()

  return { dogList, loading, error, load }
}
