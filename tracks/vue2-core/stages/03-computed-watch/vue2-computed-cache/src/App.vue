<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.2 · 计算属性缓存</p>
      <h1>computed 的缓存机制</h1>
    </header>
    <section class="panel">
      <p><textarea v-model="body" placeholder="输入 JSON 或文本"></textarea></p>
      <p><select v-model="contentType"><option value="application/json">application/json</option><option value="text/plain">text/plain</option></select></p>
      <pre>{{ formattedBody }}</pre>
      <p>字符数：{{ bodyLength }}</p>
      <p>formattedBody 执行次数：{{ readRuns() }}（重渲染计数：{{ tick }}）</p>
      <button @click="rerender">只重渲染（不改数据）</button>
      <button @click="refresh">刷新（refreshToken + 1）</button>
    </section>
  </main>
</template>

<script>
let runs = 0

export default {
  name: 'App',
  data() {
    return {
      body: '{"a":1,"b":2}',
      contentType: 'application/json',
      refreshToken: 0,
      tick: 0
    }
  },
  computed: {
    formattedBody() {
      // TODO 1：显式读 this.refreshToken 后格式化 body，每次执行 runs += 1
      return this.body
    },
    bodyLength() {
      // TODO 2：返回 this.formattedBody.length
      return 0
    }
  },
  methods: {
    readRuns() {
      return runs
    },
    rerender() {
      this.tick += 1
    },
    refresh() {
      this.refreshToken += 1
    }
  }
}
</script>
