<script setup>
import { ref } from 'vue'
import PanelBox from './components/PanelBox.vue'

const showHeader = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-8.1.2 · 具名插槽</p>
      <h1>给插槽出口起名字</h1>
      <p class="hint">
        子组件用 <code>&lt;slot name="header"&gt;</code> 留出口，父组件用
        <code>&lt;template #header&gt;</code> 填充对应区域。
      </p>
      <PanelBox>
        <template v-if="showHeader" #header>
          <h2>自定义标题</h2>
          <p class="small">这是父组件传入的 header。</p>
        </template>
        <p>这是默认插槽内容。</p>
        <template #footer>
          <p class="small">这是父组件传入的 footer。</p>
        </template>
      </PanelBox>
      <div class="row">
        <button type="button" @click="showHeader = !showHeader">
          切换 header（当前：{{ showHeader ? '传入' : '不传' }}）
        </button>
      </div>
      <p class="small">不传 header 时，应该看到子组件提供的后备标题。</p>
    </section>
  </main>
</template>
