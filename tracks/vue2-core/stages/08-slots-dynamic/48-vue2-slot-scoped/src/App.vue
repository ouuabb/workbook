<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-8.3 · 作用域插槽</p>
      <h1>作用域插槽</h1>
      <p class="hint">
        子组件在 <code>&lt;slot :row="row" :index="index"&gt;</code> 上把数据传回父组件，父组件用
        <code>v-slot="{ row, index }"</code> 接收。
      </p>

      <h2>自定义行渲染</h2>
      <KeyValueList :items="headers">
        <template v-slot="{ row, index }">
          <span class="tag">#{{ index + 1 }}</span>
          <code>{{ row.key }}</code>
          <span>: {{ row.value }}</span>
        </template>
      </KeyValueList>

      <h2>使用后备内容</h2>
      <KeyValueList :items="headers" />
    </section>
  </main>
</template>

<script>
import KeyValueList from './components/KeyValueList.vue'

export default {
  name: 'SlotScopedExercise',
  components: { KeyValueList },
  data() {
    return {
      headers: [
        { key: 'Content-Type', value: 'application/json' },
        { key: 'Authorization', value: 'Bearer ***' },
      ],
    }
  },
}
</script>

<style scoped>
h2 {
  margin: 20px 0 8px;
  font-size: 16px;
}

.tag {
  padding: 0 6px;
  color: #2b5dab;
  background: #eef4ff;
  border-radius: 4px;
}
</style>
