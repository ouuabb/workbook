<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.3 · computed 与 method</p>
      <h1>computed 与 method 的取舍</h1>
    </header>
    <section class="panel">
      <p><input v-model="keyword" type="search" placeholder="按 URL 过滤" /></p>
      <ul>
        <li v-for="item in visibleHistory" :key="item.id">
          <span>{{ formatTime(item.at) }}</span>
          <span>{{ item.method }} {{ item.url }}</span>
          <button @click="remove(item.id)">删除</button>
        </li>
      </ul>
      <p v-if="!visibleHistory.length">没有匹配的记录</p>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      keyword: '',
      history: [
        { id: 'h1', method: 'GET', url: '/api/users', at: 1797000000000 },
        { id: 'h2', method: 'POST', url: '/api/orders', at: 1797003600000 }
      ]
    }
  },
  computed: {
    visibleHistory() {
      // TODO 1：按 keyword 过滤 this.history
      return this.history
    }
  },
  methods: {
    formatTime(value) {
      // TODO 2：返回 new Date(value).toLocaleTimeString('zh-CN')
      return String(value)
    },
    remove(id) {
      this.history = this.history.filter((item) => item.id !== id)
    }
  }
}
</script>
