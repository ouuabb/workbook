<script setup>
/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 【本文件在教什么】
 * 1. 订阅端：onMounted 里 `emitter.on('toast', push)`，onUnmounted 里 `emitter.off('toast', push)`——
 *    “谁订阅、谁取消”必须成对出现，这是事件总线最容易漏的一步。
 * 2. 定时器清理：每条提示对应一个 setTimeout，用 Map 记着定时器句柄；
 *    组件卸载时把所有定时器清掉，避免回调在组件销毁后继续跑。
 * 3. 列表渲染的细节：用自增 id 作 key，而不是数组下标，因为提示会被不定时地从中间删掉。
 *
 * 【API 最小用法】
 *   onMounted(() => emitter.on('toast', push))     // 挂载后开始接收
 *   function push({ message, type }) { … setTimeout(() => remove(id), 2600) }
 *   onUnmounted(() => { emitter.off('toast', push); timers.forEach(clearTimeout); timers.clear() })
 *   <div v-for="item in items" :key="item.id" class="toast" :class="item.type">
 *
 * 【在本项目的数据流】
 *   任意地方的 useToast().show('已保存', 'success')
 *     → emitter.emit('toast', { message, type })
 *     → 本组件 push()：加进 items、注册 2600ms 后 remove
 *     → 模板按 items 渲染；.toast 的 class 由 type 决定（success / warn / error / info 对应 styles.css 里的配色）
 *     → 2.6 秒后自动淡出并从数组移除；组件卸载则 off + 清全部定时器
 *   本组件挂在 01-shell/App.vue 的根部，所以切换页面时提示不会跟着页面一起消失。
 *
 * 【常见错误】
 *   1. 只在 setup 里 on、忘记 off：组件销毁后 push 仍可能被调用，访问已卸载组件的 ref 会警告甚至报错。
 *   2. 只 push 不设定时器：提示会永远留在页面上；只设定时器不记录句柄，卸载时又清不掉。
 *   3. 在 remove 里不 clearTimeout：用户点掉提示后，定时器仍会在 2.6 秒后触发一次 remove——虽然幂等，但白白留着定时器。
 *   4. 用数组下标作 v-for 的 key：删掉中间一条后，后续项的 key 前移，Vue 会复用错节点，动画和内容可能错位。
 *   5. 把 ToastHost 放进某个页面组件里：切页面时它被卸载，跨页面提示就丢了；应放在 App 根部（本项目如此）。
 *   6. `emitter.on('toast', (payload) => push(payload))` 再 off 时找不到同一个函数：off 必须传同一个引用，
 *      所以这里用命名函数 push，直接 on/off 它。
 *   7. 以为 push 的 payload 一定完整：事件是自己项目里发的，但多一层解构默认值（message 为空就跳过）更稳。
 *   8. 用 `items.value.splice(index,1)` 而不重新赋值：Vue 3 能追踪 splice，但 remove 是“按 id 删”，
 *      filter 出来的新数组语义更清楚，也避免拿到过期下标。
 *
 * 【阅读顺序】
 *   emitter.js → useToast.js（发布端）→ 本文件（订阅端 + 清理）
 *   → 01-shell/App.vue（为什么挂在最外层）→ src/styles.css 里搜 .toast / .toast-host 看样式与动画时长。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *   - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 */

import { onMounted, onUnmounted, ref } from 'vue'
import { emitter } from './emitter.js'

// 当前显示中的提示列表；每个元素形如 { id, message, type }。
const items = ref([])
// id → 定时器句柄。用 Map 才能按 id 精确清理，数组按下标清理容易错位。
const timers = new Map()

function push(payload) {
  // id 只需在当前会话里唯一：时间戳 + 随机数足够，避免同毫秒内连续两条提示撞 id。
  const id = `${Date.now()}-${Math.random()}`
  items.value.push({ id, ...payload })
  // 2.6 秒后自动移除。这个值要略大于 CSS 里 .toast 的动画时长，保证动画播完再移除。
  // 句柄存进 Map，卸载时才有东西可清。
  timers.set(
    id,
    setTimeout(() => remove(id), 2600),
  )
}

function remove(id) {
  // 按 id 过滤出新数组：等价于“删除那一条”，且不会动到别的提示。
  items.value = items.value.filter((item) => item.id !== id)
  // 主动移除时把对应定时器清掉，避免它稍后再触发一次。
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

// 订阅 mitt；卸载时把监听和定时器一起清掉。
// 放在 onMounted 而不是 setup 顶层：语义上“组件已经显示，可以开始接收提示了”；
// 但无论放在哪里，都必须有对应的 onUnmounted 取消订阅。
onMounted(() => emitter.on('toast', push))
onUnmounted(() => {
  // 先解绑：之后即使还有事件发出，也不会再往已销毁组件的 items 里写。
  emitter.off('toast', push)
  // 再清所有待触发的定时器，然后清空 Map，避免闭包一直持有。
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
})
</script>

<template>
  <!-- aria-live="polite"：屏幕阅读器会在空闲时播报新提示，而不是打断用户当前操作。 -->
  <div class="toast-host" aria-live="polite">
    <!-- item.type 直接变成 class：'success' / 'warn' / 'error' / 'info'，具体颜色在 styles.css 里定义。 -->
    <div v-for="item in items" :key="item.id" class="toast" :class="item.type">
      {{ item.message }}
    </div>
  </div>
</template>
