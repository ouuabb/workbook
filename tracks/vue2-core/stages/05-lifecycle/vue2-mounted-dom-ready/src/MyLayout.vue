<script>
export default {
  name: 'MyLayout',
  data() {
    return {
      width: 0
    }
  },
  mounted() {
    // TODO：读取侧栏宽度，并监听 window 的 resize 事件。
    // this.measure()
    // window.addEventListener('resize', this.measure)
  },
  beforeDestroy() {
    // TODO：移除 resize 监听。
  },
  methods: {
    measure() {
      const el = this.$refs.sidebar
      if (el) this.width = el.offsetWidth
    }
  }
}
</script>

<template>
  <div style="display: flex; gap: 16px; align-items: flex-start">
    <aside ref="sidebar" style="width: 120px; padding: 12px; background: #eee; border-radius: 6px">侧栏</aside>
    <div>
      <p class="value">侧栏宽度：{{ width }} px</p>
      <p class="hint">调整浏览器窗口大小，测量值应始终等于左侧 aside 的实际宽度。</p>
    </div>
  </div>
</template>
