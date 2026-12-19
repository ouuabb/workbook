<script setup>
import { ref } from 'vue'
import AsyncPanel from './components/AsyncPanel.vue'

const show = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-11.1.2 · Suspense</p>
      <h1>等异步组件加载完成</h1>
      <p class="hint">
        <code>AsyncPanel.vue</code> 在 setup 中等待 1200ms。用 <code>&lt;Suspense&gt;</code> 在它完成前显示加载文案。
      </p>
      <div class="box">
        <button @click="show = !show">{{ show ? '隐藏异步组件' : '加载异步组件' }}</button>
        <p class="small">当前状态：{{ show ? '显示异步组件' : '隐藏异步组件' }}</p>
      </div>
      <!-- TODO：用 <Suspense> 包住 <AsyncPanel v-if="show" />，在 #fallback 中显示“加载中…”。 -->
      <AsyncPanel v-if="show" />
    </section>
  </main>
</template>
