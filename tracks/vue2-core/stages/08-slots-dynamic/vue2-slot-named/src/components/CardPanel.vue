<template>
  <section class="card-panel">
    <header class="card-panel__header">
      <!-- TODO 1：放具名插槽 header，后备内容为 {{ title }} -->
      <span>{{ title }}</span>
    </header>
    <div class="card-panel__body">
      <!-- TODO 2：放默认插槽；删掉下面的占位文案 -->
      <p class="card-panel__placeholder">正文插槽待实现</p>
    </div>
    <!-- TODO 3：只在父组件传了 footer 时渲染页脚容器，并在里面放具名插槽 footer -->
    <footer class="card-panel__footer">
      <span>footer 插槽待实现</span>
    </footer>
  </section>
</template>

<script>
export default {
  name: 'CardPanel',
  props: {
    title: { type: String, default: '' },
  },
}
</script>

<style scoped>
.card-panel {
  margin-bottom: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  overflow: hidden;
}

.card-panel__header,
.card-panel__body,
.card-panel__footer {
  padding: 12px 16px;
}

.card-panel__header {
  background: #fafafa;
  border-bottom: 1px solid #eee;
}

.card-panel__footer {
  border-top: 1px solid #eee;
}

.card-panel__placeholder {
  margin: 0;
  color: #888;
}
</style>
