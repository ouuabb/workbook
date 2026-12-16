<script>
import { onMounted, ref } from 'vue'

export default {
  name: 'V3OnMounted',
  setup() {
    const inputEl = ref(null)
    const width = ref(0)

    // TODO: onMounted 里对 inputEl.value 判空后聚焦，
    // 并把 offsetWidth 写入 width。

    function focusInput() {
      inputEl.value?.focus()
    }

    return { inputEl, width, focusInput }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.2 · onMounted</p>
      <h1>挂载后聚焦与测量</h1>
      <input ref="inputEl" placeholder="挂载后自动聚焦" />
      <button @click="focusInput">聚焦</button>
      <p class="hint">输入框宽度：{{ width }} px</p>
    </div>
  </div>
</template>
