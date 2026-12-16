<script>
import { onMounted, onUnmounted, ref } from 'vue'

export default {
  name: 'CleanupTimer',
  setup() {
    const seconds = ref(0)
    let timer = null

    // TODO: onMounted 启动每秒递增 seconds 的 setInterval；
    // onUnmounted 里 clearInterval(timer) 并置为 null。

    return { seconds }
  },
}
</script>

<template>
  <p class="hint">已运行：{{ seconds }} 秒</p>
</template>
