<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-1.2 · 单向数据流与严格模式</p>
      <h1>Vuex 单向数据流、严格模式、开发环境与插件</h1>
    </header>
    <section class="panel">
      <p>count：{{ count }}</p>
      <button @click="increment(1)">提交 mutation +1</button>
      <button @click="incrementAsync(1)">分发 action 异步 +1</button>
      <button @click="directMutate">绕过 mutation 直接改 state</button>
      <p>提示：打开浏览器控制台，查看日志插件打印的 mutation 记录；开发模式下直接改 state 会触发严格模式报错。</p>
    </section>
  </main>
</template>

<script>
import { mapState, mapMutations, mapActions } from 'vuex'

export default {
  name: 'App',
  computed: {
    ...mapState(['count']),
  },
  methods: {
    ...mapMutations(['increment']),
    ...mapActions(['incrementAsync']),
    // 故意绕过 mutation，用来观察严格模式的行为
    directMutate() {
      this.$store.state.count += 1
    },
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
