<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：请求工作台：把草稿、环境变量、发送、响应和历史串成一条链。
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

/*
 * 知识卡片（会重复出现）
 *
 * ref：把值包成带 .value 的响应式对象；模板自动解包，JavaScript 里要写 .value。
 * reactive：适合一组会一起变化的字段；直接解构会失去响应，要解构就先用 toRefs。
 * computed：只读 ref，依赖变化才重新计算；不要在 getter 里改别的状态。
 * watch：某个值变化后做一件明确的事；watchEffect：自动收集依赖，依赖变了就重新跑。
 */

// TODO 阶段 02：请求工作台
//
// 这一页是本项目的主流程。参考版路径：
// starters/vue3-project/src/pages/HomeView.vue
//
// 目标：
// 1. 用 reactive 管理请求草稿（method、url、params、headers、body）。
// 2. 用 ref 管理响应、loading、response。
// 3. 用 computed 拼出替换了 {{baseUrl}} 的实际 URL。
// 4. 用 watch 监听路由 query，实现历史重放。
// 5. 用 watchEffect 修改 document.title。
// 6. 用 onMounted 聚焦 URL 输入框；用模板 ref 调 AppInput.focus()。
// 7. 用 useRequestRunner 发送、取消、显示耗时。
// 8. 发送成功后写入历史，并允许保存到集合。
//
// 先只把页面骨架跑起来，再逐条实现。不要一次写完。
</script>

<template>
  <div class="page-head">
    <h1>请求工作台</h1>
    <p class="lead">这是练习版。先读 README 和 docs/stages.md，再按 TODO 实现本页。</p>
  </div>

  <div class="section">
    <p class="empty">
      当前页还没有实现。先完成阶段 02 的第 1 条：让 method、URL 和发送按钮出现。
    </p>
    <p class="hint">
      参考版：<code>starters/vue3-project/src/pages/HomeView.vue</code>。
      不要直接复制整页；先自己写，卡住 20 分钟再看。
    </p>
  </div>
</template>
