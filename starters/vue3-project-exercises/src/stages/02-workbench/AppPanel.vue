<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：通用面板：header/actions/footer 三个具名插槽。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

/**
 * 一个最小的面板插槽组件。
 * header / actions / footer 是具名插槽，默认插槽放正文。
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
