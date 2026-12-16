<script>
import MyInput from './MyInput.vue'

export default {
  name: 'App',
  components: { MyInput },
  data() {
    return {
      url: 'https://example.com/docs/getting-started',
      lastAction: '暂无'
    }
  },
  methods: {
    focusInput() {
      // TODO：通过 this.$refs.urlInput 调用子组件暴露的 focus 方法。
      this.lastAction = '聚焦'
    },
    selectInput() {
      // TODO：通过 this.$refs.urlInput 调用子组件暴露的 select 方法。
      this.lastAction = '全选'
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.9 · $refs</p>
      <h1>$refs 与 $parent/$children</h1>
      <p class="hint">给子组件加 ref，父组件就能在 mounted 之后访问该组件实例并调用它公开的方法。</p>
      <div class="row">
        <MyInput ref="urlInput" v-model="url" placeholder="输入网址" />
        <button @click="focusInput">聚焦</button>
        <button @click="selectInput">全选</button>
      </div>
      <p class="value">最后一次操作：{{ lastAction }}</p>
    </section>
  </main>
</template>
