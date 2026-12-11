<template>
  <div class="options-child">
    <!-- parentCount 是 computed：读 this.$parent.count，父组件 count 变化时这里会自动更新。 -->
    <p>子组件读到的父组件计数：<strong>{{ parentCount }}</strong></p>
    <!-- ref="button" 在 Options API 里不需要额外声明，渲染后 this.$refs.button 就是这个按钮。 -->
    <button ref="button" class="btn secondary" type="button" @click="notifyParent">
      通过 $parent 通知父组件
    </button>
    <p class="hint">{{ note }}</p>
  </div>
</template>

<script>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. `$parent` 到底是什么：它指向“组件树上的父组件实例”，不是父 DOM 节点，也不是路由。
 *    这里用它演示两件事：读父组件 data（parentCount）、调父组件 methods（notifyParent）。
 * 2. 为什么这是反模式：子组件一旦依赖 $parent，就只能在“恰好是这个父组件”的场景下工作；
 *    换一个父组件、单独测试、或把父组件包一层，$parent 就变了甚至为 undefined。
 *    正确做法是 emit 事件或 props 注入。
 * 3. Options API 里的模板 ref：`ref="button"` → `this.$refs.button` → 原生 DOM 的 focus()。
 *    组合式对照：`const button = ref(null)` + `button.value.focus()`。
 *
 * 【API 最小用法】
 *   export default {
 *     data() { return { note: '…' } },
 *     computed: { parentCount() { return this.$parent?.count ?? '—' } },
 *     methods: {
 *       focus() { this.$refs.button.focus() },                 // 被父组件通过 $refs 调用
 *       notifyParent() { this.$parent.receive('…') },          // 反向调用父组件方法
 *     },
 *   }
 *   // 模板：<button ref="button" @click="notifyParent">
 *
 * 【在本项目的数据流】
 *   父组件 OptionsApiLab 的 `this.$refs.child.focus()`
 *     → 本组件 focus() → this.$refs.button.focus()（真实 DOM 聚焦）→ 改 note 文案
 *   本组件 notifyParent()
 *     → this.$parent.receive('子组件通过 $parent 调用了父组件方法。')
 *     → 父组件 receive() 里 count += 1、message = 文本
 *     → 父组件重渲染 → 本组件 computed parentCount 重新读取 $parent.count
 *   本组件不涉及 Pinia，也不发网络请求，纯粹是 API 对照实验。
 *
 * 【常见错误】
 *   1. 把 $parent 当成 DOM 父节点：它是组件实例；想操作 DOM 请用 ref 或 querySelector。
 *   2. `$parent` 为 undefined 就调用：根组件没有父级；本组件如果被单独挂载（如单元测试）也会是 undefined，
 *      所以这里用 `?.` 和 typeof 判断兜底。
 *   3. 在 mounted 之前读 `this.$refs.button`：模板未挂载，拿到 undefined；focus() 只应在事件/挂载后调用。
 *   4. 以为 computed 里的 $parent.count 不会更新：父组件 data 是响应式的，读取时会被追踪，父组件改了这里会重算。
 *   5. 用 `$parent.$parent` 向上找祖先：层级一变就断，应该用 provide/inject。
 *   6. 子组件直接 `this.$parent.count = 0` 改父数据：虽然能改（对象引用），但破坏了单向数据流，父组件完全不知情。
 *   7. v-for 里的 ref 会是数组：多个同名 ref 时 `this.$refs.button` 是数组，`.focus()` 会报错；这里只有一个按钮，安全。
 *   8. 事件/方法名与父组件不一致（父组件没有 receive 方法）：这里先判断 typeof 再调用，避免直接抛错。
 *   9. 以为本组件的 note 会持久化：它只是 data，刷新就回到初始文案。
 *
 * 【阅读顺序】
 *   OptionsApiLab.vue（父组件的 $refs 与 @notify）→ 本文件（$parent 的另一端）
 *   → 02-workbench/AppInput.vue（组合式里“暴露方法给父组件”的正确姿势：defineExpose）
 *   → 07-feedback/emitter.js（比 $parent 更解耦的跨层通信方式）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *   - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 */

export default {
  name: 'OptionsApiChild',
  data() {
    return {
      // 只用于展示“父组件调用过 focus()”。
      note: '还没有和父组件通信。',
    }
  },
  computed: {
    // $parent 是组件实例的父级；它能读到父组件的公开状态。
    // 这是旧 API，容易和 DOM 层级混淆，别在新代码里依赖它。
    // `?.` 兜底：没有父组件（根/单独挂载）时返回 undefined，再用 ?? 显示“—”。
    parentCount() {
      return this.$parent?.count ?? '—'
    },
  },
  methods: {
    // 这个方法不是 Vue 生命周期，而是给父组件通过 this.$refs.child.focus() 调用的。
    // 组合式写法：defineExpose({ focus })。
    focus() {
      this.$refs.button.focus()
      this.note = '父组件通过 $refs 调用了 focus()。'
    },
    // 反向调用父组件方法：能跑通，但把父子耦合成“必须存在 receive”的固定结构。
    // 推荐改法：this.$emit('notify', '…')，让父组件自己决定怎么处理。
    notifyParent() {
      // 先判断父组件确实有这个方法，避免父组件复用/替换时直接 TypeError。
      if (typeof this.$parent?.receive === 'function') {
        this.$parent.receive('子组件通过 $parent 调用了父组件方法。')
      }
    },
  },
}
</script>
