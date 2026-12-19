<template>
  <div class="kv">
    <div v-for="(row, index) in items" :key="index" class="kv__row">
      <!-- TODO：给 <slot> 传入 :row="row" 和 :index="index"，并保留里面的后备内容 -->
      <slot>
        <span class="kv__key">{{ row.key }}</span>
        <span class="kv__sep">=</span>
        <span class="kv__value">{{ row.value }}</span>
      </slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'KeyValueList',
  props: {
    items: { type: Array, default: () => [] },
  },
}
</script>

<style scoped>
.kv {
  margin-bottom: 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
}

.kv__row {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 12px;
}

.kv__row + .kv__row {
  border-top: 1px solid #eee;
}

.kv__sep {
  color: #888;
}

.kv__value {
  color: #555;
}
</style>
