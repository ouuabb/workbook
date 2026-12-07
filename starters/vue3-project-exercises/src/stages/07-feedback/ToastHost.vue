<script setup>
/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 本文件职责：Toast 展示：订阅 mitt、定时关闭、组件卸载时清理定时器。
 * 本阶段目标：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。
 * 关键知识点：mitt、组合式函数、生命周期清理、定时器清理
 * 阅读顺序：emitter.js → useToast.js → ToastHost.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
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

/*
 * 练习指导 · 阶段 07（本文件已完成，是“订阅 + 定时器 + 卸载清理”的样板）
 *
 * 本文件练什么：全局只挂一个订阅者，把事件变成短生命周期的列表项。
 *   输入：emitter 的 'toast' 事件（payload 来自 useToast）。
 *   输出：.toast-host 里按顺序渲染的 .toast 项；2.6 秒后自动移除。
 *
 * 三个关键实现点：
 *   1. onMounted 里 emitter.on：必须在挂载后订阅，确保只订阅一次；
 *   2. push 时同时记录 setTimeout，remove 时 clearTimeout 并从 Map 删除；
 *   3. onUnmounted 里 off + 清空所有定时器，避免组件销毁后回调操作 items。
 *
 * 验收：
 *   - 连续快速点 3 次保存，出现 3 条提示，各自 2.6 秒后消失；
 *   - 提示出现期间切换路由，提示不被重复、也不残留；
 *   - 控制台无 “Cannot read properties of null” 之类卸载后更新告警。
 *
 * 常见错误：
 *   - 只在 onUnmounted 里 off，不移除定时器：定时器仍会回调已销毁组件的 ref；
 *   - 每条 toast 用同一个 id / key，出现覆盖或复用错 DOM；
 *   - 把 2.6 秒写成硬编码却忘了在 remove 时清理，快速连点后定时器叠加。
 *
 * 参考版：starters/vue3-project/src/stages/07-feedback/ToastHost.vue
 * 本文件已完整；阶段 07 的 TODO 是理解并复述这三个清理动作，不需要改代码。
 */
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <div v-for="item in items" :key="item.id" class="toast" :class="item.type">
      {{ item.message }}
    </div>
  </div>
</template>
