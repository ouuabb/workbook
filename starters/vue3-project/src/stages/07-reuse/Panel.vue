<template>
  <section class="panel">
    <header class="panel-head">
      <slot name="header">
        <h3>面板</h3>
      </slot>
    </header>

    <div class="panel-body">
      <!-- 默认插槽同时把 count 回传给父组件，属于作用域插槽。 -->
      <slot :count="count"></slot>
    </div>

    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer"></slot>
    </footer>
  </section>
</template>

<script setup>
defineProps({
  count: {
    type: Number,
    default: 0
  }
})
</script>
