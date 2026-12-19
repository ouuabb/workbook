<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-2.1 · 响应式边界</p>
      <h1>data 与响应式系统边界</h1>
    </header>
    <section class="panel">
      <pre>form：{{ form }}</pre>
      <p>第一项：{{ requests[0].method }} {{ requests[0].url }}</p>
      <p>数组长度：{{ requests.length }}</p>
      <button @click="addTimeoutLegacy">普通赋值新增 timeout</button>
      <button @click="addTimeoutReactive">$set 新增 timeout（TODO 1）</button>
      <button @click="updateFirstRequest">把第一项改成 POST（TODO 2）</button>
      <button @click="deleteTimeout">$delete 删除 timeout（TODO 3）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      form: { name: '集合 A' },
      requests: [{ id: 'r1', method: 'GET', url: '/api/users' }]
    }
  },
  methods: {
    addTimeoutLegacy() {
      // 这是反面写法：Vue 2 侦测不到新增键
      this.form.timeout = 30000
    },
    addTimeoutReactive() {
      // TODO 1：用 this.$set(this.form, 'timeout', 30000)
    },
    updateFirstRequest() {
      // TODO 2：用 this.$set 修改 requests[0]
    },
    deleteTimeout() {
      // TODO 3：用 this.$delete(this.form, 'timeout')
    }
  }
}
</script>
