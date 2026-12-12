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

// 9.1.1（知识说明）：Vue 2 对应写法是 mixin + 事件总线（或 Vue.observable）：Vue 3 的“自定义 hook”
// 是一个普通函数，内部调用 ref/onMounted 等组合式 API，返回状态与方法；Vue 2 没有组合式 API，
// 复用逻辑的惯用手段是 mixin（把 data/methods/生命周期合并进组件），跨组件通信则用实例事件总线。
// 本文件同时演示两者：toastMixin 提供 notify，toastBus 提供跨组件通道（实现见下方 TODO）。
export const toastMixin = {
  methods: {
    // @card VUE3-9.1.2 调用时机：mixin 方法可在任意时机调用，不依赖 setup 栈。
    // Vue 2 没有 setup 上下文，mixin 的 methods 直接挂在组件实例上，created/mounted/事件回调里都能调用；
    // Vue 3 的自定义 hook 必须先在 setup 里调用，才能拿到当前组件实例与生命周期。
    //
    // TODO [阶段 9 · 生命周期与清理] @todo VUE3-9.1.1
    // 目标：用 mixin 封装“任意组件都能提示”的可复用逻辑（Vue 3 对应自定义 hook）
    // 输入：notify(message, type, duration)
    // 输出：toastBus.$emit('toast', { id, message, type, duration })；空消息直接忽略
    // 验收：任意视图中调用 this.notify('已保存') 后（ToastHost 实现订阅时）出现提示；空串不产生提示
    // 提示：mixin 把 methods 合并进组件；跨组件通信用 new Vue() 事件总线；不要把 toast 列表放 mixin data
    // 占位：notify 什么都不做，所有“通知”按钮/操作都没有反馈。
    notify(message, type = 'info', duration = 2800) {
      void message
      void type
      void duration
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

// 9.1.3（知识说明）：Vue 2 对应写法是“谁订阅谁退订”：Vue 3 的 hook 里用 onUnmounted 清理自己注册的
// 副作用（监听器、定时器、连接）；Vue 2 没有 hook 的自动清理约定，责任在组件生命周期里显式完成。
// 本文件只负责“发事件”，不注册任何监听，所以无需清理；订阅方 ToastHost 在 beforeDestroy 里
// 调用 toastBus.$off('toast', handler) 并清掉定时器——清理责任跟着资源的创建者走（历史模块的截断见 TODO）。
export default toastMixin

// @card VUE3-9.1.4 Vue 2 对应写法是 mixin：Vue 3 的 composable 通过显式 return 暴露 API，命名冲突由
// 调用方解构时决定；Vue 2 的 mixin 是“隐式合并”——data 合并、同名方法后者覆盖前者、生命周期
// 钩子按 mixin→组件的顺序都执行。好处是使用成本低，坏处是来源不清晰、命名容易撞车，
// 因此本项目的 mixin 只放与业务无关的通用能力（提示、请求执行），命名统一加 notify 前缀。
