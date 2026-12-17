<script setup>
import { ref } from 'vue'

const showModal = ref(false)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-11.1.1 · Teleport</p>
      <h1>把弹窗传送到页面外层容器</h1>
      <p class="hint">
        <code>index.html</code> 里准备了 <code>#modal-root</code>。让弹窗的真实 DOM 挂到它下面，同时保留开关行为。
      </p>
      <div class="box">
        <button @click="showModal = true">打开弹窗</button>
        <p class="small">弹窗状态：{{ showModal ? '已打开' : '已关闭' }}</p>
      </div>
      <!-- TODO：用 <Teleport to="#modal-root"> 包住下面的弹窗，保留 v-if 与开关逻辑。 -->
      <div v-if="showModal" class="modal-overlay">
        <div class="modal-card">
          <h2>这是一个弹窗</h2>
          <p>它需要被传送到 <code>#modal-root</code>，而不是继续留在 <code>#app</code> 里。</p>
          <button @click="showModal = false">关闭</button>
        </div>
      </div>
    </section>
  </main>
</template>
