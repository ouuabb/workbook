<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-8.1 · 插槽基础与后备内容</p>
      <h1>插槽基础与后备内容</h1>
      <p class="hint">
        父组件写在子组件标签里的内容会替换子组件的 <code>&lt;slot&gt;</code>；没有传内容时才显示后备内容。
      </p>

      <InfoPanel title="请求详情">
        <p>请求地址：{{ request.url }}</p>
      </InfoPanel>

      <InfoPanel title="空状态面板" />
    </section>
  </main>
</template>

<script>
import InfoPanel from './components/InfoPanel.vue'

export default {
  name: 'SlotDefaultFallbackExercise',
  components: { InfoPanel },
  data() {
    return {
      request: { url: 'https://api.example.com/users/42' },
    }
  },
}
</script>

<style scoped>
.info-panel {
  margin-bottom: 12px;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 6px;
}
</style>
