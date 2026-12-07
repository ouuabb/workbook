<script setup>
/**
 * 带插槽的容器。
 *
 * 默认插槽放正文；header 和 footer 是具名插槽。
 * 父组件可以决定内容，容器只负责布局。
 */
defineProps({
  title: { type: String, default: '' },
  note: { type: String, default: '' },
})
</script>

<template>
  <section class="panel">
    <header class="panel__head">
      <div>
        <h2 v-if="title">{{ title }}</h2>
        <p v-if="note" class="muted">{{ note }}</p>
      </div>
      <slot name="header" />
    </header>

    <div class="panel__body">
      <slot />
    </div>

    <footer v-if="$slots.footer" class="panel__foot">
      <slot name="footer" />
    </footer>
  </section>
</template>
