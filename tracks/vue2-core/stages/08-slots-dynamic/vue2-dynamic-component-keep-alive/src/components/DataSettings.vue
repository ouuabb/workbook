<template>
  <div class="tab-panel">
    <h2>数据设置</h2>
    <label class="field">
      保留天数：
      <input v-model.number="retention" type="number" min="1" />
    </label>
    <p class="muted">激活次数：{{ activations }}</p>
  </div>
</template>

<script>
export default {
  name: 'DataSettings',
  data() {
    return {
      retention: 7,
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
  width: 80px;
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}
</style>
