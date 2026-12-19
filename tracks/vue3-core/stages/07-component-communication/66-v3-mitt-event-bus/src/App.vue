<script setup>
import { ref } from 'vue'
import SenderPanel from './components/SenderPanel.vue'
import ListenerPanel from './components/ListenerPanel.vue'

const showListener = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.4.3 · 事件总线</p>
      <h1>用事件总线跨组件通信</h1>
      <p class="hint">
        发送方只管 emit，接收方在挂载时 on、卸载时用同一个函数 off，避免组件卸载后仍被触发。
      </p>
      <SenderPanel />
      <div class="row">
        <button type="button" @click="showListener = !showListener">
          {{ showListener ? '卸载 ListenerPanel' : '挂载 ListenerPanel' }}
        </button>
      </div>
      <ListenerPanel v-if="showListener" />
      <p class="small">先发送几次，再卸载接收方继续发送，观察次数是否变化。</p>
    </section>
  </main>
</template>
