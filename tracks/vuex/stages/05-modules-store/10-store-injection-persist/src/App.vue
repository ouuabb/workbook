<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-5.2 · store 注入与持久化</p>
      <h1>store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化</h1>
    </header>
    <section class="panel">
      <p>this.$store.state.theme：{{ theme }}</p>
      <p>组件外读取到的主题：{{ outsideTheme }}</p>
      <button @click="toggle">切换主题并写入 localStorage</button>
      <p>提示：切换后刷新页面，主题应从 localStorage 恢复。</p>
    </section>
  </main>
</template>

<script>
import { readThemeOutsideComponent } from './store/outside'

export default {
  name: 'App',
  data() {
    return {
      outsideTheme: readThemeOutsideComponent(),
    }
  },
  computed: {
    theme() {
      return this.$store.state.theme
    },
  },
  methods: {
    toggle() {
      const next = this.theme === 'dark' ? 'light' : 'dark'
      // 通过 mutation 修改 state，持久化插件会监听它并写回 localStorage
      this.$store.commit('SET_THEME', next)
      this.outsideTheme = readThemeOutsideComponent()
    },
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
