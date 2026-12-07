<script setup>
/**
 * TODO 阶段 05：补齐具名插槽。
 *
 * 现在只有默认插槽。
 * 需要增加 header 和 footer，并只在有内容时渲染 footer。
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
    </header>

    <div class="panel__body">
      <slot />
    </div>
  </section>
</template>
