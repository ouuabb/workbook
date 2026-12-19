<script>
import Vue from 'vue'
import ChildSection from './ChildSection.vue'

const themeStore = Vue.observable({ theme: 'light' })

export default {
  name: 'App',
  components: { ChildSection },
  provide() {
    return {
      themeStore,
      setTheme: (theme) => {
        themeStore.theme = theme
      }
    }
  },
  computed: {
    currentTheme() {
      return themeStore.theme
    }
  },
  methods: {
    toggleTheme() {
      themeStore.theme = themeStore.theme === 'light' ? 'dark' : 'light'
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-7.2 · 响应式 provide</p>
      <h1>让 provide 的值保持响应式</h1>
      <p class="hint">provide 一个用 Vue.observable 创建的对象，孙组件注入后读取属性就能建立响应式依赖。</p>
      <p class="value">App 当前主题：{{ currentTheme }}</p>
      <button @click="toggleTheme">App 切换主题</button>
      <ChildSection />
    </section>
  </main>
</template>
