<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.9 · immediate</p>
      <h1>watch 的 immediate 与初始化时序</h1>
    </header>
    <section class="panel">
      <p>
        <label>
          本地主题
          <select ref="themeSelect" v-model="localTheme">
            <option value="light">浅色</option>
            <option value="dark">深色</option>
          </select>
        </label>
      </p>
      <p>configuredTheme：{{ configuredTheme }} · localTheme：{{ localTheme }}</p>
      <button @click="configuredTheme = configuredTheme === 'light' ? 'dark' : 'light'">切换 store 主题</button>
      <ul>
        <li v-for="(event, index) in events" :key="index">{{ event }}</li>
      </ul>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      configuredTheme: 'light',
      localTheme: 'light',
      events: []
    }
  },
  watch: {
    // TODO 1：改成 { handler(value, oldValue) { ... }, immediate: true }
    configuredTheme(value, oldValue) {
      // TODO 2：同步 localTheme 并记录 value / oldValue / $refs 就绪
    }
  },
  created() {
    this.events.push('created')
  },
  mounted() {
    this.events.push('mounted：$refs 就绪=' + !!this.$refs.themeSelect)
  }
}
</script>
