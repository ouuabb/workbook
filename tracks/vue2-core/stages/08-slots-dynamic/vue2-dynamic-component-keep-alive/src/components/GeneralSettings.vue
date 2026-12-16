<template>
  <div class="tab-panel">
    <h2>通用设置</h2>
    <label class="field">
      站点名称：
      <input v-model="siteName" placeholder="输入后切走再切回" />
    </label>
    <p class="muted">激活次数：{{ activations }}</p>
  </div>
</template>

<script>
export default {
  name: 'GeneralSettings',
  data() {
    return {
      siteName: '',
      activations: 0,
    }
  },
  activated() {
    this.activations += 1
  },
}
</script>

<style scoped>
.tab-panel {
  padding: 16px 0 4px;
}

h2 {
  margin: 0 0 12px;
  font-size: 18px;
}

.field {
  display: block;
  margin-bottom: 12px;
  color: #555;
}

input {
  margin-left: 6px;
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
</style>
