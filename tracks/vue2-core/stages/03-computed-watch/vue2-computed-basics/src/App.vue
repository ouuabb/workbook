<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.1 · 计算属性</p>
      <h1>computed 是什么</h1>
    </header>
    <section class="panel">
      <p>总请求数：{{ totalRequests }}</p>
      <p>成功率：{{ successRate }}%</p>
      <p>最近一条：{{ latestRequest ? latestRequest.url : '暂无' }}</p>
      <button @click="addSuccess">追加成功请求</button>
      <button @click="addFailure">追加失败请求</button>
      <ul>
        <li v-for="item in history" :key="item.id">{{ item.id }} · {{ item.status }} · {{ item.url }}</li>
      </ul>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      nextId: 3,
      history: [
        { id: 'req-1', status: 200, url: '/api/users' },
        { id: 'req-2', status: 500, url: '/api/orders' }
      ]
    }
  },
  computed: {
    totalRequests() {
      // TODO 1：返回 this.history.length
      return 0
    },
    successRate() {
      // TODO 2：空数组返回 0，否则返回 2xx 占比的整数百分比
      return 0
    },
    latestRequest() {
      // TODO 3：返回 this.history[0] || null
      return null
    }
  },
  methods: {
    addSuccess() {
      this.history = [{ id: 'req-' + this.nextId++, status: 200, url: '/api/users/' + (this.nextId - 1) }].concat(this.history)
    },
    addFailure() {
      this.history = [{ id: 'req-' + this.nextId++, status: 500, url: '/api/orders/' + (this.nextId - 1) }].concat(this.history)
    }
  }
}
</script>
