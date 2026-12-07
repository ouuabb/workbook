<script setup>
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
