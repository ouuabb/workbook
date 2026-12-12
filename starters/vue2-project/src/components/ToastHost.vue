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
    // @card VUE2-7.3 Vue 2 对应写法是 new Vue() 作为事件总线：Vue 3 的实例缺少 $on/$off，社区常用 mitt
    // （200 字节的发布订阅库）替代；Vue 2 直接借用实例事件即可，本文件的 toastBus 就是这样一个空实例。
    // 订阅必须传具名方法引用，退订时才能精确移除同一个监听器。
    toastBus.$on('toast', this.pushToast)
  },

  // @card VUE2-5.4 Vue 2 对应写法是 beforeDestroy + this.$off：Vue 3 的 onUnmounted 在组件卸载后执行，
  // 适合释放副作用；Vue 2 的 beforeDestroy 在实例仍可用时执行，必须先退订再让实例销毁。
  // 清理清单：1) 事件总线监听；2) 所有自动关闭的定时器。
  // 不清理的后果：热更新后旧实例继续响应，用户会看到“同一条提示出现两次”。
  beforeDestroy() {
    toastBus.$off('toast', this.pushToast)

    // 定时器 id 存在以 toast.id 为键的普通对象里，逐个清除。
    Object.keys(this.timers).forEach((id) => {
      clearTimeout(this.timers[id])
    })
    this.timers = {}
  },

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
/*

 * ── 阅读复盘：Toast 容器 ───────────────────────────────────
 * ToastHost 监听全局 toast 总线，把消息渲染成右下角提示，并负责
 * 自动消失、手动关闭与过渡动画。
 *
 * 【1】为什么用 new Vue() 做总线
 * Vue 2 项目里最轻的发布订阅就是 new Vue()：$on/$emit/$off。
 * 它不依赖 Vuex，也不会把 UI 消息写进持久化状态。Vue 3 移除了
 * 实例事件，需要 mitt 或 provide/inject。
 *
 * 【2】订阅时机
 * created 里 bus.$on('toast', this.push)；beforeDestroy 里 $off。
 * 忘记 $off 会导致组件销毁后仍收到消息，甚至重复弹。
 *
 * 【3】定时器管理
 * 每条 toast 有 timer；手动关闭时 clearTimeout。定时器存在
 * this.timers 对象里（不是数组），按 id 增删，避免遍历。
 *
 * 【4】transition-group
 * 用 <transition-group name="toast"> 做进入/离开动画；
 * 需要给每个 item :key。CSS 里只定义 enter/leave 的位移与透明度，
 * 不做 height 动画（高度动画在列表增删时容易抖）。
 *
 * 【5】ARIA
 * 容器 role="status" aria-live="polite"；错误类 toast 可加
 * role="alert"。不要用 aria-live="assertive"，会打断用户当前朗读。
 *
 * 【6】最大条数
 * 超过 4 条时移除最旧的，防止刷屏。这个上限是体验参数，
 * 不是内存保护；真正的保护是调用方不要循环弹。
 *
 * 【7】常见错误：在 toast 里放交互按钮
 * 自动消失的 toast 里放按钮，用户还没点到就没了；需要交互时用
 * 对话框或常驻提示。
 *
 * 【8】常见错误：$off 不传回调
 * bus.$off('toast') 会移除该事件的所有监听，包括别的组件；
 * 只移除自己的回调：bus.$off('toast', this.push)。
 *
 * 【9】测试建议
 * 1）调用 toast.success，应出现并在超时后消失；
 * 2）连续 6 条，只保留最新 4 条；
 * 3）手动关闭后定时器不应再触发；
 * 4）组件销毁后总线不应再有监听。

 */

// @card VUE2-8.5 过渡与动画
// Vue 2 对应写法：`<transition>` 包裹单个元素/组件，在 `v-if`、`v-show`、动态组件切换时应用进入/离开过渡。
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
