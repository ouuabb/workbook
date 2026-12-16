<script setup>
import { ref } from 'vue'
import ExposePanel from './components/ExposePanel.vue'

const panelRef = ref(null)
const result = ref('还没有尝试读取')

function focusPanel() {
  // TODO：调用 panelRef.value?.focus()
}

function clearPanel() {
  // TODO：调用 panelRef.value?.clear()
}

function readInternal() {
  result.value = String(panelRef.value?.text)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1.4 · defineExpose</p>
      <h1>只暴露行为，不暴露内部状态</h1>
      <p class="hint">
        父组件通过模板 ref 能看到的，只有子组件用 <code>defineExpose</code> 公开的成员。
      </p>
      <ExposePanel ref="panelRef" />
      <div class="row">
        <button type="button" @click="focusPanel">聚焦</button>
        <button type="button" @click="clearPanel">清空</button>
        <button type="button" @click="readInternal">读取内部状态</button>
      </div>
      <p class="value">读取结果：<strong>{{ result }}</strong></p>
      <p class="small">如果显示 undefined，说明 text 没有被暴露，封装边界生效了。</p>
    </section>
  </main>
</template>
