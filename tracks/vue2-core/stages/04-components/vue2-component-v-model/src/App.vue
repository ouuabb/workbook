<script>
import MyInput from './MyInput.vue'

export default {
  name: 'App',
  components: { MyInput },
  data() {
    return {
      name: 'Vue 2',
      initial: 'Vue 2'
    }
  },
  methods: {
    reset() {
      this.name = this.initial
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.6 · 组件 v-model</p>
      <h1>组件上的 v-model</h1>
      <p class="hint">父组件写 v-model，等价于向子组件传 value 并监听 input 事件。</p>
      <div class="row">
        <MyInput v-model="name" placeholder="请输入名称" />
        <button @click="reset">重置</button>
      </div>
      <p class="value">父组件 name：{{ name }}</p>
      <p class="value">镜像：{{ name || '（空）' }}</p>
    </section>
  </main>
</template>
