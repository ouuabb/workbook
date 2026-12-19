<script setup>
import { ref } from 'vue'
import TabA from './TabA.vue'
import TabB from './TabB.vue'

const showModal = ref(false)
const current = ref(TabA)

// TODO：用 defineAsyncComponent(() => import('./AsyncPanel.vue')) 声明 AsyncPanel
const AsyncPanel = { template: '<p>待实现</p>' }
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-11.1 · 内置组件</p>
      <h1>内置组件：Teleport、Suspense、KeepAlive</h1>
      <button type="button" @click="showModal = true">打开弹窗</button>
      <!-- TODO：用 <Teleport to="body"> 包住下面的弹窗内容 -->
      <div v-if="showModal" class="modal">
        <p>弹窗内容</p>
        <button type="button" @click="showModal = false">关闭弹窗</button>
      </div>

      <p class="controls">
        <button type="button" @click="current = TabA">TabA</button>
        <button type="button" @click="current = TabB">TabB</button>
      </p>
      <!-- TODO：用 <KeepAlive> 包住 <component :is="current" /> -->
      <component :is="current" />

      <!-- TODO：用 <Suspense> 包住 <AsyncPanel />，并加 #fallback 显示“加载中…” -->
      <AsyncPanel />
    </section>
  </main>
</template>
