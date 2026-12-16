<script>
export default {
  name: 'LegacyPanel',
  props: { log: { type: Array, required: true } },
  mounted() {
    this.log.push('选项式 mounted')
  },
  beforeUnmount() {
    this.log.push('选项式 beforeUnmount')
  },
}
</script>

<template>
  <div class="panel">
    <p class="hint">选项式组件运行中（只读对照）</p>
  </div>
</template>
