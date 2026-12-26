<script setup>
import { provide, reactive, readonly } from 'vue'
import ParentPanel from './ParentPanel.vue'

const theme = reactive({ color: '蓝色' })
const site = reactive({ name: 'Vue 笔记' })

// TODO 1：用 provide 提供 theme、readonly(site) 和 source（字符串“来自 App”）

function toggleSite() {
  site.name = site.name === 'Vue 笔记' ? 'Vue 背诵卡' : 'Vue 笔记'
}

function toggleTheme() {
  theme.color = theme.color === '蓝色' ? '紫色' : '蓝色'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-7.4 · provide/inject</p>
      <h1>跨层级依赖注入</h1>
      <p class="hint">
        祖先 provide，任意深度后代 inject；同一 key 后提供的覆盖先提供的。
      </p>
      <p class="value">App 主题：<strong>{{ theme.color }}</strong>；站点：<strong>{{ site.name }}</strong></p>
      <div class="row">
        <button type="button" @click="toggleTheme">App 切换主题</button>
        <button type="button" @click="toggleSite">切换站点名</button>
      </div>
      <ParentPanel />
    </section>
  </main>
</template>
