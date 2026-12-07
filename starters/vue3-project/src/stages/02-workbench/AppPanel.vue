<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * 插槽（slot）的最小可用形态：一个“带壳子的面板”，把标题、操作按钮、页脚这些位置留给使用者填，
 * 自己只决定“放在哪里、什么时候显示”。本文件没有 props、没有 emits、没有状态——这正是插槽组件的常态：
 * 它不拥有数据，只拥有布局。
 *
 * 【API 最小用法】
 *   子组件：
 *     <slot />                     默认插槽：父组件写在标签中间的内容放这里
 *     <slot name="header" />       具名插槽：父组件用 <template #header> 填充
 *   父组件：
 *     <AppPanel>
 *       <template #header><h2>标题</h2></template>
 *       <template #actions><button>保存</button></template>
 *       正文（自动进默认插槽）
 *       <template #footer>脚注</template>
 *     </AppPanel>
 *   `#header` 是 `v-slot:header` 的简写。
 *
 * 【在本项目的数据流】
 *   ResponsePanel.vue（响应面板）把加载中、状态码、耗时塞进 #header，把“复制”按钮塞进 #actions，
 *   把“显示响应头”的 <details> 塞进 #footer，正文放 <pre>。数据全部由 ResponsePanel 持有，
 *   AppPanel 只负责排版——所以响应区的外观能统一，而内容逻辑留在各自页面里。
 *   当前 Search：`grep -rn "AppPanel" src` 能看到它只被 ResponsePanel 使用。
 *
 * 【常见错误】
 *   1. 在父组件里用 `#header="data"` 却对应一个没有传参的 `<slot name="header" />`：
 *      拿到的是 undefined，模板里访问 data.xxx 直接报错（作用域插槽必须由子组件 :param 传）。
 *   2. `$slots.header` 的判断是“父组件有没有传这个插槽”，不是“插槽内容是否为空”；
 *      传了 `<template #header></template>` 也算有，头部会渲染成一条空栏。
 *   3. 在 <script setup> 里解构 `$slots`：它只能在模板表达式里用（或 `useSlots()`）；
 *      这里直接用 `$slots` 是模板作用域内的属性，不需要 import。
 *   4. 给插槽内容再套一层 div 时注意样式：本组件的 panel-head 用 flex 布局，两个 div 分别是左右两侧，
 *      少包一层 div，按钮会被当成标题的一部分。
 *   5. 期望父组件“没传插槽时”出现默认文案：不会自动发生，要在 <slot> 内部写默认内容，或在父组件决定。
 *
 * 【阅读顺序】
 *   本文件（插槽的最小骨架）→ ResponsePanel.vue（真实用法：三类插槽 + 作用域）
 *   → 03-collections/RequestList.vue（作用域插槽，把 request 数据交给父组件渲染）
 *   → 08-settings/README.md 的「slots」卡片做复习。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 */

/**
 * 一个最小的面板插槽组件。
 * header / actions / footer 是具名插槽，默认插槽放正文。
 */
</script>

<template>
  <section class="panel">
    <!-- 头部只在“有人传了 header 或 actions”时才渲染，避免空标题栏占位。
         $slots 是模板里直接可用的对象，键就是插槽名。 -->
    <header v-if="$slots.header || $slots.actions" class="panel-head">
      <!-- 两层 div 分别是标题区和按钮区，配合 .panel-head 的 flex 做左右分布。 -->
      <div><slot name="header" /></div>
      <div><slot name="actions" /></div>
    </header>
    <!-- 默认插槽：父组件写在 <AppPanel> 和 </AppPanel> 之间的内容（不含 template 包裹的部分）。 -->
    <slot />
    <!-- 页脚同理，只在使用方需要时才出现。 -->
    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer" />
    </footer>
  </section>
</template>
