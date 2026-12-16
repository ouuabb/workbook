<script>
import MyInput from './MyInput.vue'

export default {
  name: 'App',
  components: { MyInput },
  data() {
    return {
      keyword: 'Vue 2',
      lastAction: '暂无'
    }
  },
  methods: {
    focusSearch() {
      // TODO：调用 this.$refs.search.focus()，记录 lastAction。
    },
    selectSearch() {
      // TODO：调用 this.$refs.search.select()，记录 lastAction。
    },
    clearSearch() {
      // TODO：调用 this.$refs.search.clear()，记录 lastAction。
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-6.3 · ref 封装边界</p>
      <h1>ref 的封装边界与替代方案</h1>
      <p class="hint">父组件应通过子组件暴露的语义方法协作，而不是依赖子组件内部的 ref 或 data。</p>
      <div class="row">
        <MyInput ref="search" v-model="keyword" placeholder="输入关键字" />
        <button @click="focusSearch">聚焦</button>
        <button @click="selectSearch">全选</button>
        <button @click="clearSearch">清空</button>
      </div>
      <p class="value">关键字：{{ keyword || '（空）' }}</p>
      <p class="hint">最后一次操作：{{ lastAction }}</p>
    </section>
  </main>
</template>
