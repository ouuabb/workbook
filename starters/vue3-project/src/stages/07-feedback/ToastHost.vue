<script setup>
/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 本文件职责：Toast 展示：订阅 mitt、定时关闭、组件卸载时清理定时器。
 * 本阶段目标：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。
 * 关键知识点：mitt、组合式函数、生命周期清理、定时器清理
 * 阅读顺序：emitter.js → useToast.js → ToastHost.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
 * - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *
 */

import { onMounted, onUnmounted, ref } from 'vue'
import { emitter } from './emitter.js'

const items = ref([])
const timers = new Map()

function push(payload) {
  const id = `${Date.now()}-${Math.random()}`
  items.value.push({ id, ...payload })
  timers.set(
    id,
    setTimeout(() => remove(id), 2600),
  )
}

function remove(id) {
  items.value = items.value.filter((item) => item.id !== id)
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

// 订阅 mitt；卸载时把监听和定时器一起清掉。
onMounted(() => emitter.on('toast', push))
onUnmounted(() => {
  emitter.off('toast', push)
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
})
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <div v-for="item in items" :key="item.id" class="toast" :class="item.type">
      {{ item.message }}
    </div>
  </div>
</template>
