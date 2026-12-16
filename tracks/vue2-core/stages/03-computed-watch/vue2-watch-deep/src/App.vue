<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.8 · deep 监听</p>
      <h1>watch 的 deep 监听</h1>
    </header>
    <section class="panel">
      <p><label>环境名：<input v-model="environment.name" /></label></p>
      <p><label>变量值：<input v-model="environment.variables[0].value" /></label></p>
      <pre>variables：{{ snapshot || '（空）' }}</pre>
      <p>deep 回调次数：{{ count }} · 新旧同一引用：{{ sameRef === null ? '（尚未触发）' : sameRef }}</p>
      <button @click="addVariable">追加变量</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      environment: {
        name: '测试',
        variables: [{ key: 'token', value: '' }]
      },
      count: 0,
      sameRef: null,
      snapshot: ''
    }
  },
  watch: {
    environment: {
      handler(next, previous) {
        // TODO 1：记录 count、sameRef 与 snapshot
      },
      deep: true
    }
  },
  methods: {
    addVariable() {
      this.environment.variables.push({ key: 'var' + (this.environment.variables.length + 1), value: '' })
    }
  }
}
</script>
