<script setup>
import { defineAsyncComponent, ref } from 'vue'
import TabA from './TabA.vue'
import TabB from './TabB.vue'

const showModal = ref(false)
const current = ref('TabA')

// TODO：用 defineAsyncComponent(() => import('./AsyncPanel.vue')) 声明 AsyncPanel
const AsyncPanel = { template: '<p>待实现</p>' }
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-11.1 · 内置组件</p>
      <h1>内置组件：Teleport、Suspense、KeepAlive</h1>
      <button type="button" @click="showModal = true">打开弹窗</button>
      <Teleport to="body">
        <div v-if="showModal" class="modal">
          <p>弹窗内容</p>
          <button type="button" @click="showModal = false">关闭弹窗</button>
        </div>
      </Teleport>

      <p class="controls">
        <button type="button" @click="current = 'TabA'">TabA</button>
        <button type="button" @click="current = 'TabB'">TabB</button>
      </p>
      <KeepAlive>
        <component :is="current" />
      </KeepAlive>

      <Suspense>
        <AsyncPanel />
        <template #fallback>
          <p>加载中…</p>
        </template>
      </Suspense>
    </section>
  </main>
</template>
