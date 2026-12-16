<script>
import ChildPanel from './ChildPanel.vue'

export default {
  name: 'App',
  components: { ChildPanel },
  data() {
    return {
      logs: [],
      text: '第一版文案',
      showChild: true,
      seed: 0
    }
  },
  created() {
    this.log('parent created')
  },
  mounted() {
    this.log('parent mounted')
  },
  methods: {
    log(message) {
      this.logs.unshift(message)
    },
    updateText() {
      this.text = '文案 ' + ++this.seed
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.6 · 生命周期顺序</p>
      <h1>父子组件的生命周期顺序</h1>
      <p class="hint">挂载时父先创建、子先完成；销毁时子先完成、父后清理。点击按钮观察日志顺序。</p>
      <div class="row">
        <button @click="updateText">修改文案</button>
        <button @click="showChild = !showChild">{{ showChild ? '销毁子组件' : '创建子组件' }}</button>
      </div>
      <ChildPanel v-if="showChild" :text="text" @log="log" />
      <ul>
        <li v-for="(log, index) in logs.slice(0, 16)" :key="index">{{ log }}</li>
      </ul>
    </section>
  </main>
</template>
