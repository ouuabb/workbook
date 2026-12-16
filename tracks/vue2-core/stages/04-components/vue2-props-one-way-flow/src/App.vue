<script>
import ChildPanel from './ChildPanel.vue'

export default {
  name: 'App',
  components: { ChildPanel },
  data() {
    return {
      parentTitle: '父组件的标题',
      items: [
        { id: 1, text: '第一条' },
        { id: 2, text: '第二条' },
        { id: 3, text: '第三条' }
      ],
      removed: []
    }
  },
  methods: {
    removeItem(id) {
      const target = this.items.find((item) => item.id === id)
      this.items = this.items.filter((item) => item.id !== id)
      if (target) this.removed.push(target.text)
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.1 · 单向数据流</p>
      <h1>props 与单向数据流</h1>
      <p class="hint">父组件把数据通过 props 传给子组件；子组件不直接改 props，而是用事件请求父组件修改。</p>
      <div class="row">
        <label>父标题：<input v-model="parentTitle" /></label>
      </div>
      <ChildPanel :title="parentTitle" :items="items" @remove="removeItem" />
      <p class="value">父组件收到的删除记录：{{ removed.length ? removed.join('、') : '暂无' }}</p>
    </section>
  </main>
</template>
