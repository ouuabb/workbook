<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.7 · 监听源</p>
      <h1>watch 的监听源：路径、函数与数组</h1>
    </header>
    <section class="panel">
      <p><label>name：<input v-model="form.name" /></label></p>
      <p><label>baseUrl：<input v-model="form.baseUrl" /></label></p>
      <p>changed：{{ changed }}</p>
      <p>函数源 fnLog：{{ fnLog || '（暂无）' }}</p>
      <ul>
        <li v-for="(entry, index) in entries" :key="index">{{ entry }}</li>
      </ul>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      form: { name: '', baseUrl: 'https://api.example.com' },
      changed: false,
      entries: [],
      fnLog: '',
      stopFnWatch: null
    }
  },
  watch: {
    'form.baseUrl'(next, previous) {
      // TODO 1：记录路径监听日志
    },
    // TODO 2：把下面这个 handler 改成方法名字符串 'markChanged'
    'form.name'() {}
  },
  mounted() {
    // TODO 3：用 this.$watch 注册函数源并保存取消函数
  },
  beforeDestroy() {
    // TODO 4：调用 this.stopFnWatch
  },
  methods: {
    markChanged() {
      this.changed = true
    }
  }
}
</script>
