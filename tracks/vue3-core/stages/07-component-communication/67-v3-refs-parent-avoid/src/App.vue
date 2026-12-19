<script setup>
import { ref } from 'vue'
import ScrollPanel from './components/ScrollPanel.vue'

const panelRef = ref(null)
const secretResult = ref('还没有读取')

function goTop() {
  // TODO：调用 panelRef.value?.scrollToTop()
}

function readSecret() {
  secretResult.value = String(panelRef.value?.secret)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.4.4 · $refs / $parent 的边界</p>
      <h1>只通过显式暴露的方法协作</h1>
      <p class="hint">
        父组件通过模板 ref 调用子组件公开的方法；子组件未 expose 的内部状态，父组件读不到。
      </p>
      <ScrollPanel ref="panelRef" />
      <div class="row">
        <button type="button" @click="goTop">滚动到顶部</button>
        <button type="button" @click="readSecret">读取未暴露字段</button>
      </div>
      <p class="value">读取 secret 的结果：<strong>{{ secretResult }}</strong></p>
      <p class="small">先把列表向下滚，再点“滚动到顶部”观察效果。</p>
    </section>
  </main>
</template>
