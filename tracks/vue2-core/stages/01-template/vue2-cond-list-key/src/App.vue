<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.4 · 条件与列表</p>
      <h1>条件渲染、列表渲染与 key</h1>
    </header>
    <section class="panel">
      <p v-if="loading">加载中…</p>
      <!-- TODO 2：在这里补 v-else-if="!requests.length" 的空态提示 -->
      <ul v-else>
        <!-- TODO 1：把 :key="index" 改成 :key="request.id" -->
        <li v-for="(request, index) in requests" :key="index">
          {{ index + 1 }}. {{ request.method }} {{ request.url }}
          <button @click="remove(request.id)">删除</button>
        </li>
      </ul>
      <p>共 {{ requests.length }} 条 · loading={{ loading }}</p>
      <button @click="loading = !loading">切换 loading</button>
      <button @click="requests = []">清空列表</button>
      <button @click="reset">重置列表</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      loading: false,
      requests: [
        { id: 'r1', method: 'GET', url: '/api/users' },
        { id: 'r2', method: 'POST', url: '/api/orders' },
        { id: 'r3', method: 'DELETE', url: '/api/orders/1' }
      ]
    }
  },
  methods: {
    remove(id) {
      this.requests = this.requests.filter((item) => item.id !== id)
    },
    reset() {
      this.requests = [
        { id: 'r1', method: 'GET', url: '/api/users' },
        { id: 'r2', method: 'POST', url: '/api/orders' }
      ]
    }
  }
}
</script>
