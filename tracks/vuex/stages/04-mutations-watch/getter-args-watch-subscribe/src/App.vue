<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-4.2 · getter 传参与 store 订阅</p>
      <h1>getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction</h1>
    </header>
    <section class="panel">
      <p>商品数量（mapState）：{{ items ? items.length : 0 }}</p>
      <p>byId(1) 结果（mapGetters + 传参调用）：{{ selected ? selected.name : '未找到' }}</p>
      <p>watch 观察到的数量：{{ watchedLength }}</p>
      <p>最近一次 action：{{ lastAction }}</p>
      <button @click="addItem('新商品-' + (items ? items.length + 1 : 1))">添加商品（mapActions）</button>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters, mapActions } from 'vuex'

export default {
  name: 'App',
  data() {
    return {
      watchedLength: 0,
      lastAction: '无',
      stopWatch: null,
      stopSubscribe: null,
    }
  },
  computed: {
    ...mapState(['items']),
    // TODO: 用 mapGetters 数组形式映射 getters 中的 byId
    selected() {
      return this.byId ? this.byId(1) : null
    },
  },
  methods: {
    ...mapActions(['addItem']),
  },
  created() {
    // TODO: 用 this.$store.watch((state) => state.items.length, (value) => { this.watchedLength = value }) 监听数量，
    // 并把返回的取消函数保存到 this.stopWatch
    // TODO: 用 this.$store.subscribeAction({ after: (action) => { this.lastAction = action.type } }) 记录 action，
    // 并把返回的取消函数保存到 this.stopSubscribe
  },
  beforeDestroy() {
    if (this.stopWatch) this.stopWatch()
    if (this.stopSubscribe) this.stopSubscribe()
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
