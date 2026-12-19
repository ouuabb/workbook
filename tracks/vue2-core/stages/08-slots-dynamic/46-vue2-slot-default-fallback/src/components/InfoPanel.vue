<template>
  <section class="info-panel">
    <header class="info-panel__header">{{ title }}</header>
    <div class="info-panel__body">
      <!-- TODO：放一个默认 <slot>，内部给后备内容 <p class="info-panel__empty">暂无内容</p>，然后删掉下面的占位 -->
      <p class="info-panel__empty">插槽待实现</p>
    </div>
  </section>
</template>

<script>
export default {
  name: 'InfoPanel',
  props: {
    title: { type: String, default: '' },
  },
}
</script>

<style scoped>
.info-panel__header {
  margin-bottom: 8px;
  font-weight: 600;
}

.info-panel__empty {
  margin: 0;
  color: #888;
}
</style>
