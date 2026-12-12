/**
 * 本文件教什么：
 *   1. 自定义 hook 的形态：一个普通函数，内部持有响应式状态与副作用，返回「状态 + 操作」。
 *   2. `reactive` 包一个 `ref` 时会发生什么：ref 作为 reactive 的属性会自动解包，读写不用 .value。
 *   3. `toRefs` 的用途：把 reactive 对象拆成一组 ref，调用方解构后仍保持响应式。
 *   4. hook 的清理责任：自己创建的定时器必须自己清，不能指望使用方记得。
 * API / 语法最小用法：
 *   ```js
 *   const { items, push, dismiss } = useToast() // items 是 ref，模板里自动解包
 *   push('已保存', 'ok')
 *   ```
 * 在数据流里起什么作用：
 *   全局轻提示。任何页面调用 `push()` → 模块级 state 追加一条 → ToastHost 渲染。
 *   state 是模块级单例，所以跨页面切换时 toast 不会消失；这也意味着它不随某个组件卸载而销毁。
 * 常见错误：
 *   1. 每个组件各建一份 state → 提示只在当前页面出现，切页就没了。
 *   2. 定时器写在组件里 → hook 里 push 的 toast 永远不会自动消失。
 *   3. 直接 `items.value.length = 0` 清空 → 丢失响应式；要用 splice 就地清。
 *   4. 在 setup 之外（例如路由守卫）调用并期待自动清理 → 没有组件作用域可挂，必须手写清理。
 * 相关文件：
 *   src/components/ToastHost.vue（渲染）、src/styles.css（.toast 样式）、
 *   src/views/*.vue（调用方）、src/composables/useRequestRunner.js（同类 hook，可对照阅读）。
 * 阅读顺序：
 *   composables/useToast.js → composables/useRequestRunner.js → components/ToastHost.vue。
 */
import { reactive, ref, toRefs } from 'vue'

// 单例提示在 3.2 秒后自动消失；ttl 传 0 表示「手动关闭」。
const DEFAULT_TTL = 3200

/**
 * @impl VUE3-2.2.1 这里实现了 reactive 是什么：state 是 Proxy，push 时对 items 的写入
 * 与模板里对 items 的读取都会被追踪，所以新增一条提示不需要手动通知谁。
 */
const state = reactive({
  items: [],
  /**
   * @impl VUE3-2.1.5 这里实现了 ref 在 reactive 里自动解包：seq 是 ref，但通过 state.seq
   * 读写时拿到的是数字本身（不必写 state.seq.value）。queue 自增就靠这个特性。
   */
  seq: ref(0),
})

// 定时器登记表：id → timeout 句柄。清理责任在 hook 内部（见下方 dismiss/clear）。
const timers = new Map()

/**
 * 提示 hook。
 * @returns {{
 *   items: import('vue').Ref<Array<object>>,
 *   seq: import('vue').Ref<number>,
 *   push: (message: string, tone?: string, ttl?: number) => string,
 *   dismiss: (id: string) => void,
 *   clear: () => void,
 * }}
 */
export function useToast() {
  /**
   * 推一条提示。
   * @param {string} message 文案
   * @param {'info'|'ok'|'warn'|'error'} [tone] 语气，决定颜色
   * @param {number} [ttl] 存活毫秒数，0 表示不自动关闭
   * @returns {string} 提示 id
   */
  function push(message, tone = 'info', ttl = DEFAULT_TTL) {
    // seq 是 ref 但被 reactive 解包了，这里直接当数字用。
    state.seq += 1
    const id = `toast_${state.seq}`
    state.items.push({ id, message: String(message ?? ''), tone })
    if (ttl > 0) {
      /**
       * @impl VUE3-9.1.3 这里实现了 hook 的清理责任：定时器在 hook 内部创建、在 hook 内部清理。
       * 使用方只看到 push/dismiss，不需要知道有一个 setTimeout 在跑；
       * dismiss 与 clear 都会清掉句柄，避免「消失后定时器仍在」的泄漏。
       */
      const handle = setTimeout(() => dismiss(id), ttl)
      timers.set(id, handle)
    }
    return id
  }

  /**
   * 关掉一条提示（用户点击或自动超时都会走这里，所以必须幂等）。
   * @param {string} id
   */
  function dismiss(id) {
    const index = state.items.findIndex((item) => item.id === id)
    if (index >= 0) state.items.splice(index, 1)
    const handle = timers.get(id)
    if (handle) {
      clearTimeout(handle)
      timers.delete(id)
    }
  }

  /**
   * 清空全部提示。
   */
  function clear() {
    for (const handle of timers.values()) clearTimeout(handle)
    timers.clear()
    // 用 splice 就地清空，保留 items 这个代理数组，避免丢掉响应式入口。
    state.items.splice(0, state.items.length)
  }

  /**
   * @impl VUE3-2.3.3 这里实现了 toRefs：state 是 reactive 对象，直接 `const { items } = state`
   * 拿到的是普通数组（解构会丢响应式）；toRefs(state) 把每个属性转成 ref，
   * 调用方解构后 items.value 仍与 state.items 保持连接。
   */
  return {
    ...toRefs(state),
    push,
    dismiss,
    clear,
  }
}

/**
 * @impl VUE3-9.1.4 这里实现了 hooks 与 mixin 的差别：useToast 用普通函数 + 显式返回值
 * 提供能力，依赖（无）与产出（items/push）都写在签名上；换成 mixin 时，data/methods
 * 会被隐式合并进组件，同名冲突只能到运行时才发现，也看不出这个方法是谁注入的。
 */

/**
 * 非组件场景（例如 axios 拦截器、路由守卫）需要的直接操作入口。
 * 为什么单独暴露：`useToast()` 约定在 setup 里调用，而模块级函数没有这个限制。
 */
export const toast = {
  push: (message, tone, ttl) => {
    // 复用 hook 内的实现需要先拿到实例；这里用一个最小对象避免重复逻辑。
    const api = useToast()
    return api.push(message, tone, ttl)
  },
}
