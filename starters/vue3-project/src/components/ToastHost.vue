<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast" tag="div" class="toast-host__list">
      <div
        v-for="item in items"
        :key="item.id"
        class="toast"
        :class="`toast--${item.tone}`"
        role="status"
      >
        <span class="toast__dot" aria-hidden="true"></span>
        <span class="toast__message">{{ item.message }}</span>
        <button class="toast__close" type="button" aria-label="关闭提示" @click="dismiss(item.id)">
          ×
        </button>
      </div>
    </TransitionGroup>

    <!-- 开发期才显示：证明 setup() 里 this 是 undefined，且 reactive 里的 ref 会被自动解包。 -->
    <p v-if="isDev" class="toast-host__debug">
      setup() 内 this 的类型：{{ thisType }} · 提示序号（reactive 里的 ref）：{{ seq }}
    </p>
  </div>
</template>

<script>
/**
 * 本文件教什么：
 *   1. 不用 script setup 时，setup() 函数怎么写、返回什么。
 *   2. setup 的执行时机：在 beforeCreate 之前，组件实例还没建好。
 *   3. 为什么 setup 里 `this` 是 undefined，那该从哪里拿数据。
 *   4. 返回值如何暴露给模板：返回对象的键直接进入模板作用域，ref 会自动解包。
 * API / 语法最小用法：
 *   ```js
 *   export default {
 *     setup() {
 *       const count = ref(0)
 *       return { count } // 模板里写 {{ count }}，不用 .value
 *     },
 *   }
 *   ```
 * 在数据流里起什么作用：
 *   唯一的「输出端」：useToast 的模块级队列变了，这里渲染；点击关闭调用 dismiss。
 *   它不生产任何提示，只负责把队列画出来，因此可以放在 App.vue 的任意位置。
 * 常见错误：
 *   1. 在 setup 里写 `this.$refs` 或 `this.$emit` → this 是 undefined，直接报错。
 *   2. 忘记 return，或者 return 了但模板里拼错大小写 → 模板拿到 undefined。
 *   3. 以为 setup 返回的 ref 在模板里要写 .value → 模板自动解包，写了反而是错的。
 *   4. 在 setup 顶层读 DOM（document.querySelector）→ 组件还没挂载，必然拿不到。
 * 相关文件：
 *   src/composables/useToast.js（数据来源）、src/App.vue（挂载位置）、
 *   src/components/App.vue 里的 script setup 写法可作为 1.2.1 的对照。
 * 阅读顺序：
 *   composables/useToast.js → components/ToastHost.vue（本文件）
 *   → components/AppPanel.vue（script setup 写法对照）。
 */
import { defineComponent } from 'vue'

import { useToast } from '@/composables/useToast'

export default defineComponent({
  // 显式 name：调试工具里能看到 <ToastHost>，也便于递归/自引用场景。
  name: 'ToastHost',

  /**
   * @impl VUE3-1.1.1 这里实现了 setup 是什么：它是组合式 API 的入口函数，
   * 在组件创建阶段执行一次，负责建立响应式状态、注册生命周期、返回模板需要的东西。
   * 本文件刻意不用 script setup，就是为了让你看到这个函数的本来面貌。
   */
  setup() {
    /**
     * @impl VUE3-1.1.2 这里说明了 setup 的执行时机：它排在 beforeCreate 之前，
     * 此时组件实例（this）还没建立、DOM 也还没创建。所以这里不能访问 $el/$refs/$emit，
     * 只能通过返回值和事件回调与外部交互；需要 DOM 的初始化要放到 onMounted。
     */

    /**
     * @impl VUE3-1.1.3 这里解释了 setup 里的 this 为什么是 undefined：
     * Vue 调用 setup 时是普通函数调用（没有绑定调用者），而 SFC 编译产物是严格模式模块，
     * 于是 this 就是 undefined。需要的数据只能来自：① 参数（props、context）
     * ② 组合式函数（useToast）③ 自己创建的响应式状态。本文件用 ② 拿到提示队列。
     */
    const thisType = typeof this
    const isDev = import.meta.env.DEV

    const { items, seq, dismiss } = useToast()

    /**
     * @impl VUE3-1.1.4 这里实现了 setup 的返回值如何暴露给模板：返回对象的键直接进入
     * 模板作用域（items / seq / dismiss / thisType / isDev），返回 ref 时模板自动解包，
     * 所以 `v-for="item in items"` 不需要写 items.value。
     */
    return {
      items,
      seq,
      dismiss,
      thisType,
      isDev,
    }
  },
})
</script>
