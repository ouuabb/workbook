<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：通用面板：header/actions/footer 三个具名插槽。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
 */

/**
 * 一个最小的面板插槽组件。
 * header / actions / footer 是具名插槽，默认插槽放正文。
 */

/*
 * 练习指导 · 阶段 02（本文件已完成，是“具名插槽”的样板）
 *
 * 本文件练什么：子组件只提供布局位置，内容由父组件决定。
 *   输入：$slots.header / $slots.actions / $slots.footer（由父组件模板决定有没有）；
 *   输出：<section class="panel">，默认插槽放在中间。
 *   注意 v-if="$slots.header || $slots.actions"：没有对应内容时连面板头都不渲染。
 *
 * 在哪被使用：ResponsePanel 用 #header 放“响应”、#actions 放状态码、
 * #footer 放响应头折叠块。父级不传 footer，footer 就不会出现。
 *
 * 验收：打开 /，右侧响应区顶部有“响应”；没发请求时没有状态码；
 * 响应头折叠块只在有响应时出现。
 *
 * 常见错误：
 *   - 把内容写死在 AppPanel 里，组件就不再通用；
 *   - 用 props 传标题而不是 header 插槽，遇到需要按钮/状态码时又得改组件；
 *   - 忘记 <slot />，父级正文消失。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/AppPanel.vue
 */
</script>

<template>
  <section class="panel">
    <header v-if="$slots.header || $slots.actions" class="panel-head">
      <div><slot name="header" /></div>
      <div><slot name="actions" /></div>
    </header>
    <slot />
    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer" />
    </footer>
  </section>
</template>
