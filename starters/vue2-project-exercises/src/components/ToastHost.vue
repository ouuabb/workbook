<template>
  <transition-group name="toast" tag="div" class="toast-host" aria-live="polite" aria-atomic="false">
    <div
      v-for="toast in toasts"
      :key="toast.id"
      class="toast"
      :class="`toast-${toast.type}`"
      role="status"
    >
      <span class="toast-message">{{ toast.message }}</span>
      <button class="toast-close" type="button" aria-label="关闭提示" @click="dismiss(toast.id)">✕</button>
    </div>
  </transition-group>
</template>

<script>
/*
 * 本文件教什么：
 *   全局提示出口：通过事件总线订阅、定时自动关闭、组件销毁时退订与清定时器。
 * API / 语法最小用法：
 *   toastBus.$on('toast', this.pushToast)
 *   toastBus.$off('toast', this.pushToast)
 * 在数据流里起什么作用：
 *   toastMixin.notify → toastBus.$emit → 本组件 pushToast → toasts 数组 → 过渡渲染。
 *   提示不是业务数据，所以不经过 Vuex；订阅关系只在组件存活期间存在。
 * 常见错误：
 *   1. $on 传匿名函数：$off 时无法传同一个引用，退订失败；
 *   2. 只退订不清理定时器：组件销毁后定时器仍执行，访问已销毁实例的 data；
 *   3. 每次通知都 push 不设上限：连续失败会铺满屏幕，本组件最多保留 4 条。
 * 相关文件：
 *   src/mixins/toastMixin.js（发布端）、src/router/index.js 中的守卫提示、src/App.vue。
 * 阅读顺序：
 *   src/mixins/toastMixin.js → 本文件 → src/router/index.js。
 */

import { toastBus } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：一个没有 UI 库的 Toast 需要哪些边界 ───────────────
 *
 * 【1】事件总线只做“广播”，不做状态存储。
 *   toastBus 是 new Vue()；mixin/守卫 emit('toast', payload)，本组件 on 后 push 到 items。
 *   为什么不把 items 放 Vuex：toast 是瞬时 UI，刷新后不应恢复；
 *   放全局还会让“路由守卫里也能发”变得依赖 store 初始化顺序。
 *
 * 【2】定时器必须自己管理。
 *   每条 toast 3.2s 后移除；组件销毁时 clearTimeout，避免“页面已卸载仍在改数组”。
 *   Vue 2 的 beforeDestroy 是最后一个能安全访问 this 的钩子；
 *   Vue 3 对应 onBeforeUnmount/onUnmounted。
 *
 * 【3】transition-group 的 key。
 *   用自增 id 而不是 index：连续弹两条错误，index 复用会让动画错位；
 *   id 也方便“手动关闭”时定位。
 *
 * 【4】可访问性。
 *   容器 role="status" aria-live="polite"；错误用 assertive 会更吵，
 *   本项目统一 polite，避免连续报错时打断屏幕阅读器。
 *   关闭按钮带 aria-label，不依赖图标。
 *
 * 【5】事件订阅的清理。
 *   在 beforeDestroy 里 toastBus.$off('toast', this.onToast)；只销毁组件不 off，
 *   事件总线会持有组件引用，反复进出页面会泄漏，且旧组件仍会 push（看不见的幽灵 toast）。
 *
 * 【6】样式不依赖 scoped 的深度选择器。
 *   每条 toast 自己渲染，没有子组件穿透问题；z-index 用 CSS 变量统一管理。
 */
export default {
  name: 'ToastHost',

  data() {
    return {
      // 队列最多 4 条；每条 { id, message, type, duration }。
      toasts: []
    }
  },

  created() {
    // TODO [阶段 8 · 组件通信] @todo VUE2-7.3
    // 目标：用 Vue 2 实例事件做全局事件总线，订阅 toastBus 的 toast 事件
    // 输入：任意地方 toastBus.$emit('toast', { message, type, duration })
    // 输出：created 里 toastBus.$on('toast', this.pushToast)；必须传具名方法引用，退订才能匹配
    // 验收：在控制台执行 toastBus.$emit('toast',{message:'hi'}) 后页面出现提示；组件销毁再挂载不重复
    // 提示：toastBus 是 new Vue()；Vue 3 实例没有 $on/$off，常用 mitt；不要用匿名函数订阅
    // 占位：没有订阅，所有 toast 都不会显示。
  },

  // TODO [阶段 5 · 发送与响应] @todo VUE2-5.4
  // 目标：在 beforeDestroy 里清理副作用：退订事件总线 + 清除所有自动关闭定时器
  // 输入：组件即将销毁；this.timers 里存着每条 toast 的 setTimeout id
  // 输出：toastBus.$off('toast', this.pushToast)；Object.keys(this.timers) 逐个 clearTimeout 并清空
  // 验收：反复进入/离开页面后手动 emit 一条 toast，只出现一次；销毁后没有定时器再访问 this.toasts
  // 提示：beforeDestroy 是最后一个能安全访问 this 的钩子；$off 必须传与 $on 相同的函数引用
  // 占位：没有清理，定时器与订阅会残留（开发环境热更新后同一条提示出现多次）。
  beforeDestroy() {},

  methods: {
    pushToast(payload = {}) {
      const message = String(payload.message || '').trim()
      if (!message) return

      const toast = {
        id: payload.id || `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        message,
        // 未知类型回落为 info，避免 class toast-undefined 导致没有左侧色条。
        type: ['success', 'error', 'warning', 'info'].includes(payload.type) ? payload.type : 'info',
        duration: Number(payload.duration) > 0 ? Number(payload.duration) : 2800
      }

      this.toasts.push(toast)

      // 超过上限时移除最早的一条，并清掉它的定时器，防止“已移除的提示仍在计时”。
      if (this.toasts.length > 4) {
        const removed = this.toasts.shift()
        if (this.timers[removed.id]) {
          clearTimeout(this.timers[removed.id])
          delete this.timers[removed.id]
        }
      }

      // 用普通对象而不是 data 存定时器：定时器 id 不需要响应式，放进 data 只会增加无意义的依赖。
      this.timers = this.timers || {}
      this.timers[toast.id] = setTimeout(() => {
        this.dismiss(toast.id)
      }, toast.duration)
    },

    dismiss(id) {
      this.toasts = this.toasts.filter((toast) => toast.id !== id)
      if (this.timers && this.timers[id]) {
        clearTimeout(this.timers[id])
        delete this.timers[id]
      }
    }
  },

  // 定时器容器不是响应式的，用 created 里的普通属性即可；这里显式声明让读者知道它的存在。
  beforeCreate() {
    this.timers = {}
  }
}
</script>

<style scoped>
/* transition-group 的实际子项过渡：入场从右侧滑入，离场淡出。 */
.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.toast-enter,
.toast-leave-to {
  opacity: 0;
  transform: translateX(10px);
}

/* 离场时脱离文档流，避免剩余提示跳动。 */
.toast-leave-active {
  position: absolute;
}
</style>

<!--
  @card VUE2-9.4 插件不必全局：也可以写成 mixin/组件库；Vue 2 的 Vue.use 只调用插件的 install，不自动注册组件。
-->
