<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.5 · 依赖边界与副作用</p>
      <h1>computed 的依赖边界与副作用</h1>
    </header>
    <section class="panel">
      <p><input v-model="rawUrl" placeholder="包含 {{变量}}" /></p>
      <p><label>userId：<input v-model="environment.variables.userId" /></label></p>
      <p>环境：{{ environmentLabel }}</p>
      <button @click="toggleEnvironmentName">清空 / 恢复环境名</button>
      <pre>parsedUrl：{{ parsedUrl }}</pre>
      <p>仍有未解析变量：{{ hasUnresolvedVariable }}</p>
      <p>日志：{{ log || '（暂无）' }}</p>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      rawUrl: '/users/{{userId}}/posts/{{missing}}',
      environment: { name: '测试', variables: { userId: '42' } },
      log: ''
    }
  },
  computed: {
    parsedUrl() {
      // TODO 1：替换 this.rawUrl 里的 {{变量名}}
      return this.rawUrl
    },
    hasUnresolvedVariable() {
      // TODO 2：测试 this.parsedUrl 是否还含 {{xxx}}
      return false
    },
    environmentLabel() {
      // TODO 3：返回 this.environment.name || '未选择环境'
      return ''
    }
  },
  watch: {
    parsedUrl(value) {
      // TODO 4：把 '预览已变化：' + value 写入 this.log
    }
  },
  methods: {
    toggleEnvironmentName() {
      this.environment.name = this.environment.name ? '' : '测试'
    }
  }
}
</script>
