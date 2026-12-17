<script setup>
import { ref } from 'vue'
import TabA from './components/TabA.vue'
import TabB from './components/TabB.vue'

const tabs = { TabA, TabB }
const current = ref('TabA')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-11.1.3 · KeepAlive</p>
      <h1>切换页签时保留组件状态</h1>
      <p class="hint">
        两个页签各自有独立计数。用 <code>&lt;KeepAlive&gt;</code> 缓存动态组件，切走再切回时计数保持。
      </p>
      <div class="tabs">
        <button class="tab" :class="{ active: current === 'TabA' }" @click="current = 'TabA'">Tab A</button>
        <button class="tab" :class="{ active: current === 'TabB' }" @click="current = 'TabB'">Tab B</button>
      </div>
      <!-- TODO：用 <KeepAlive> 包住下面的动态组件，保留 current 的页签切换逻辑。 -->
      <component :is="tabs[current]" />
    </section>
  </main>
</template>
