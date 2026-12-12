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

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）：刻意保留普通 setup() 写法，与 script setup 对照
// @card VUE3-1.1.1 — setup 是组合式 API 的入口函数，创建阶段执行一次，负责建状态、注册生命周期、返回模板需要的东西
// @card VUE3-1.1.2 — setup 排在 beforeCreate 之前：此时 this 与 DOM 都还没建立，不能用 $el/$refs/$emit
// @card VUE3-1.1.3 — setup 里的 this 是 undefined：普通函数调用 + 模块严格模式，数据只能来自参数/组合式函数/自建状态
// @card VUE3-1.1.4 — setup 的返回值键直接进入模板作用域（items/seq/dismiss…），ref 在模板里自动解包
// ---------------------------------------------------------------------------
export default defineComponent({
  // 显式 name：调试工具里能看到 <ToastHost>，也便于递归/自引用场景。
  name: 'ToastHost',
  setup() {
    const thisType = typeof this
    const isDev = import.meta.env.DEV

    const { items, seq, dismiss } = useToast()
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
