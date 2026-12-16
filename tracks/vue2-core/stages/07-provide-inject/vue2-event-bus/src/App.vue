<script>
import ToastHost from './ToastHost.vue'
import { notify } from './bus.js'

export default {
  name: 'App',
  components: { ToastHost },
  data() {
    return {
      showHost: true
    }
  },
  methods: {
    success() {
      notify('保存成功', 'success')
    },
    warning() {
      notify('库存不足', 'warning')
    },
    info() {
      notify('同步完成', 'info')
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-7.3 · EventBus</p>
      <h1>事件总线（EventBus）</h1>
      <p class="hint">App 只负责调用 notify，ToastHost 通过同一个 bus 订阅 toast 事件。</p>
      <div class="row">
        <button @click="success">成功通知</button>
        <button @click="warning">警告通知</button>
        <button @click="info">信息通知</button>
        <button @click="showHost = !showHost">{{ showHost ? '隐藏 ToastHost' : '显示 ToastHost' }}</button>
      </div>
      <ToastHost v-if="showHost" />
    </section>
  </main>
</template>
