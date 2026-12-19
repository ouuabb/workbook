<script>
import KeyValueEditor from './KeyValueEditor.vue'

export default {
  name: 'App',
  components: { KeyValueEditor },
  data() {
    return {
      latest: { price: 99, stock: 5 }
    }
  },
  methods: {
    updateLatest(value) {
      this.latest = value
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.4 · prop 只读</p>
      <h1>prop 只读与子组件回传</h1>
      <p class="hint">子组件不直接修改对象 prop；它维护一份草稿，保存时通过事件把新值交还父组件。</p>
      <KeyValueEditor :value="latest" @input="updateLatest" />
      <p class="value">父组件最新值：{{ latest.price }} 元 / 库存 {{ latest.stock }}</p>
      <button @click="latest = { price: 120, stock: 8 }">父组件重置为 120 / 8</button>
    </section>
  </main>
</template>
