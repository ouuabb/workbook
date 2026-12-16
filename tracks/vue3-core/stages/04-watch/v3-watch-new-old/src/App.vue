<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchNewOld',
  setup() {
    const page = ref(1)
    const lastPage = ref(1)
    const dir = ref('—')

    // TODO: watch page 的 (next, prev)，更新 lastPage 与 dir。
    // 注意首轮或 prev 为 undefined 时的兜底。

    return { page, lastPage, dir }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.3 · watch 的 new 与 old</p>
      <h1>记录上一页</h1>
      <div class="controls">
        <button @click="page -= 1">上一页</button>
        <button @click="page += 1">下一页</button>
      </div>
      <p class="value">当前第 {{ page }} 页，上一页是第 {{ lastPage }} 页</p>
      <p class="meta">方向：{{ dir }}</p>
    </div>
  </div>
</template>
