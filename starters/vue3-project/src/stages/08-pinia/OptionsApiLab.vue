<template>
  <section class="options-lab">
    <h3>Options API 对照（只读理解，不用于新代码）</h3>
    <p class="hint">
      这一小块保留 Options API，是为了看清 <code>$refs</code> 和 <code>$parent</code> 的旧写法。
      新组件优先使用模板 ref 和 props / emits。
    </p>
    <div class="actions" style="margin-top: 10px">
      <!-- 父组件调用子组件方法：走 this.$refs.child（旧写法） -->
      <button class="btn secondary" type="button" @click="focusChild">
        通过 $refs 聚焦子组件
      </button>
      <!-- 模板表达式里直接改 data 也能触发更新，但把“改状态”写进事件处理器更清晰。 -->
      <button class="btn secondary" type="button" @click="count += 1">
        父计数 {{ count }}
      </button>
    </div>
    <!-- message 由子组件通过 @notify 事件回传，receive(text) 负责更新。 -->
    <p v-if="message" class="hint">{{ message }}</p>

    <!-- ref="child" 把子组件实例挂到 this.$refs.child；@notify 监听子组件 emit('notify', 文本)。 -->
    <OptionsApiChild ref="child" @notify="receive" />
  </section>
</template>

<script>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. 模板在前、Options API 的 `export default { … }` 在后——这不是推荐写法，而是刻意保留的“旧世界”样本：
 *    让你以后在真实项目里遇到 Options API 组件时，一眼认出 data / methods / this.$refs。
 * 2. `$refs` 的两层含义：
 *    - 在模板上写 `ref="child"`，`this.$refs.child` 就是子组件实例；
 *    - 实例上能调用的方法，是子组件 methods（或组合式里 defineExpose）暴露出来的。
 *    组合式 API 对照：`const child = ref(null)` + `<Child ref="child" />` + `child.value.focus()`。
 * 3. 父子通信的两种方向：父调子用 $refs（命令式），子告父用事件 `@notify="receive"`（声明式）。
 *    只有后者是推荐做法；前者适合“聚焦、滚动、播放”这类命令式操作。
 *
 * 【API 最小用法】
 *   export default {
 *     name: 'OptionsApiLab',
 *     components: { OptionsApiChild },
 *     data() { return { count: 0, message: '' } },     // 返回对象，Vue 会转成响应式
 *     methods: {
 *       focusChild() { this.$refs.child.focus() },     // 调用子组件暴露的方法
 *       receive(text) { this.count += 1; this.message = text }, // 子组件事件的负载
 *     },
 *   }
 *   // 模板：<OptionsApiChild ref="child" @notify="receive" />
 *
 * 【在本项目的数据流】
 *   点“通过 $refs 聚焦子组件”
 *     → this.$refs.child → OptionsApiChild 实例 → 调它的 focus()
 *     → 子组件里 `this.$refs.button.focus()` 让按钮获得焦点，并改 note 文案
 *   点子组件里的“通过 $parent 通知父组件”
 *     → 子组件 `this.$parent.receive(...)` → 本组件 receive(text)
 *     → count += 1、message = text → 本组件重新渲染（“父计数”数字变化）
 *   本组件只被 SettingsGeneralView 渲染，数据不进入 Pinia，刷新即丢——它只是教学样本。
 *
 * 【常见错误】
 *   1. 以为 `$refs.child` 在 created 里就有：模板还没挂载，`this.$refs` 是空对象；
 *      要在 mounted 之后（或事件回调里）访问。
 *   2. 子组件用 `v-if` 包裹后 $refs 变成 undefined：条件渲染的组件没被创建，自然没有实例。
 *   3. 在 methods 里写箭头函数：箭头函数没有自己的 this，`this.$refs` 会变成 undefined。
 *   4. 把本文件改成 `<script setup>` 却保留 `export default`：两者不能混用；
 *      要么全选项式，要么全组合式（可以额外加普通 `<script>` 放 name，但不要同时写 setup 和 data）。
 *   5. 事件名对不上：子组件 `emit('notify')`，父组件必须 `@notify`；写 `@on-notify` 不会触发。
 *   6. `@click="count += 1"` 里以为 count 是只读的：模板表达式中对 data 赋值是允许的，
 *      但复杂逻辑应搬到 methods，方便阅读和测试。
 *   7. 用 $refs 去改子组件内部 data（`this.$refs.child.note = '…'`）：绕过了子组件的封装；
 *      要么调方法，要么通过 props/emit 通信。
 *   8. 以为 `this.$refs.child` 是 DOM：它是组件实例；取 DOM 要用子组件内部的 ref 或 `$el`。
 *
 * 【阅读顺序】
 *   本文件的模板（看 ref 和 @notify 绑在哪）→ 本文件的 script（data/methods）
 *   → OptionsApiChild.vue（$parent 的另一半）→ SettingsGeneralView.vue（谁渲染了本组件）
 *   → 对照 02-workbench/AppInput.vue（组合式里的模板 ref + defineExpose）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 */

/*
 * 知识卡片（会重复出现）
 *
 * Options API 的 $refs 用来访问模板 ref，$parent 用来访问父组件实例。
 * 这两种写法现在不推荐作为首选，但读旧代码时必须认识。
 * 组合式 API 优先用模板 ref、emit、provide/inject 表达同样的关系。
 */

import OptionsApiChild from './OptionsApiChild.vue'

export default {
  // name 方便 devtools 和递归组件引用；组合式里用 defineOptions({ name }) 或文件名。
  name: 'OptionsApiLab',
  components: { OptionsApiChild },
  // data 必须是函数：每个实例一份独立数据（和 Pinia 的 state 必须写成函数是同一个道理）。
  data() {
    return {
      count: 0,
      message: '',
    }
  },
  methods: {
    // 父组件通过 this.$refs 拿到子组件实例，再调用它暴露的方法。
    // 前提：模板上写了 ref="child"，且子组件确实有 focus() 方法。
    focusChild() {
      this.$refs.child.focus()
    },
    // 子组件 emit('notify', text) 时，这里收到第一个参数 text。
    // 一次改两个字段：count 显示“收到几次”，message 显示最近一次内容。
    receive(text) {
      this.count += 1
      this.message = text
    },
  },
}
</script>
