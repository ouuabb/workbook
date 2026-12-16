<script>
import NotificationList from './NotificationList.vue'

export default {
  name: 'App',
  components: { NotificationList },
  data() {
    return {
      show: true,
      lastTick: 0
    }
  },
  methods: {
    onTick(time) {
      this.lastTick = time
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.4 · beforeDestroy</p>
      <h1>beforeDestroy 与资源清理</h1>
      <p class="hint">定时器、事件监听、第三方实例都要在创建和销毁时成对处理。</p>
      <div class="row">
        <button @click="show = !show">{{ show ? '隐藏通知组件' : '显示通知组件' }}</button>
      </div>
      <p class="value">lastTick：{{ lastTick || '暂无' }}</p>
      <NotificationList v-if="show" @tick="onTick" />
    </section>
  </main>
</template>
