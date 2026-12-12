/*
 * 本文件教什么：
 *   事件总线 + 提示混入：任意组件/路由守卫都能“喊一声”，由 ToastHost 统一显示。
 * API / 语法最小用法：
 *   import { toastMixin, toastBus } from '@/mixins/toastMixin'
 *   export default { mixins: [toastMixin], methods: { save() { this.notify('已保存') } } }
 *   toastBus.$emit('toast', { message: '来自守卫的提示', type: 'info' })
 * 在数据流里起什么作用：
 *   提示不属于业务状态，不需要进 Vuex。这里用 `new Vue()` 作为发布订阅中心：
 *   notify → toastBus.$emit → ToastHost 的 $on 回调 → 更新它自己的 data → 渲染。
 * 常见错误：
 *   1. 在 mixin 的 data 里存 Toast 列表：每个使用 mixin 的组件各有一份列表，提示会重复/丢失；
 *   2. 忘了在 ToastHost 的 beforeDestroy 里 $off：热更新后旧实例仍在监听，提示显示两次；
 *   3. 在守卫里直接 this.$toast：守卫没有组件 this，拿不到 mixin 方法，必须用总线或 store。
 * 相关文件：
 *   src/components/ToastHost.vue、src/router/index.js、各视图。
 * 阅读顺序：
 *   src/mixins/toastMixin.js → src/components/ToastHost.vue → src/router/index.js。
 */

import Vue from 'vue'
import { createId } from '@/utils/id'

// 一个“没有模板”的 Vue 实例，只借用它的 $on/$emit/$off 事件系统。
// 选择它而不是自己写发布订阅：Vue 2 的实例事件已经处理好 once、多监听者与移除逻辑。
export const toastBus = new Vue()

// @card VUE3-9.1.1 Vue 2 对应写法是 mixin + 事件总线（或 Vue.observable）：Vue 3 的“自定义 hook”
// 是一个普通函数，内部调用 ref/onMounted 等组合式 API，返回状态与方法；Vue 2 没有组合式 API，
// 复用逻辑的惯用手段是 mixin（把 data/methods/生命周期合并进组件），跨组件通信则用实例事件总线。
// 本文件同时演示两者：toastMixin 提供 notify，toastBus 提供跨组件通道。
export const toastMixin = {
  methods: {
    // @card VUE3-9.1.2 Vue 2 对应写法是“mixin 方法可在任意时机调用”：Vue 3 的 hook 必须在 setup 中
    // 同步调用，因为它依赖当前组件实例来注册 effect；Vue 2 的 mixin 方法对调用时机没有要求，
    // 事件回调、路由守卫、定时器里调用都行——它只依赖闭包里的 toastBus，不依赖调用栈。
    notify(message, type = 'info', duration = 2800) {
      const text = String(message == null ? '' : message).trim()
      if (!text) return
      toastBus.$emit('toast', {
        id: createId('toast'),
        message: text,
        type,
        duration
      })
    },

    // 语义化包装：调用处不用记字符串 'success' / 'error'，也方便未来统一加图标。
    notifySuccess(message) {
      this.notify(message, 'success')
    },

    notifyError(message) {
      this.notify(message, 'error', 4000)
    },

    notifyWarning(message) {
      this.notify(message, 'warning', 3400)
    }
  }
}

// @card VUE3-9.1.3 Vue 2 对应写法是“谁订阅谁退订”：Vue 3 的 hook 里用 onUnmounted 清理自己注册的
// 副作用（监听器、定时器、连接）；Vue 2 没有 hook 的自动清理约定，责任在组件生命周期里显式完成。
// 本文件只负责“发事件”，不注册任何监听，所以无需清理；订阅方 ToastHost 在 beforeDestroy 里
// 调用 toastBus.$off('toast', handler) 并清掉定时器——清理责任跟着资源的创建者走。
export default toastMixin

// @card VUE3-9.1.4 Vue 2 对应写法是 mixin：Vue 3 的 composable 通过显式 return 暴露 API，命名冲突由
// 调用方解构时决定；Vue 2 的 mixin 是“隐式合并”——data 合并、同名方法后者覆盖前者、生命周期
// 钩子按 mixin→组件的顺序都执行。好处是使用成本低，坏处是来源不清晰、命名容易撞车，
// 因此本项目的 mixin 只放与业务无关的通用能力（提示、请求执行），命名统一加 notify 前缀。

/*

 * ── 阅读复盘：Toast mixin ──────────────────────────────────
 * 这是“跨组件通知”的最轻实现：一个 Vue 实例做总线，一个宿主组件
 * 负责渲染，业务组件只调用 success/error/info。
 *
 * 【1】为什么用 mixin
 * 每个页面都要弹 toast；mixin 把方法注入所有页面，避免层层传递
 * emit。缺点是来源不明确（this.success 从哪来），所以文件头必须
 * 写清楚。Vue 3 里会用 composable 替代。
 *
 * 【2】bus
 * export const bus = new Vue()；ToastHost 订阅，mixin 发布。
 * 事件名 'toast'，负载 { type, message, duration }。
 *
 * 【3】id 与定时器
 * 每次 toast 生成 id；ToastHost 负责定时器，mixin 不管生命周期。
 * 这样同一条消息在多个宿主间也不会重复计时。
 *
 * 【4】duration 的默认值
 * success 2500ms、error 5000ms；错误需要更久阅读。duration=0
 * 表示不自动关闭（需要手动），用于重要错误。
 *
 * 【5】beforeDestroy
 * mixin 的 beforeDestroy 只清理自己的东西；bus 是全局的，
 * 不要在这里 $off 所有监听（会误删别的页面）。
 *
 * 【6】常见错误：在 mixin 里 setInterval
 * 定时器不清理会泄漏；本项目只发事件，不持有定时器。
 *
 * 【7】测试建议
 * 1）调用 success 应出现绿色 toast；
 * 2）error 停留更久；
 * 3）连续调用不覆盖前一条；
 * 4）页面销毁后不应再弹。


 */
