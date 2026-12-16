<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchDeep',
  setup() {
    const draft = ref({ url: '', params: [] })
    const dirty = ref(false)

    // TODO: 用 deep 监听 draft，内部字段变化时把 dirty 置为 true。

    function addParam() {
      draft.value.params.push({ key: 'a', value: '1' })
    }

    return { draft, dirty, addParam }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.5 · watch 的 deep</p>
      <h1>未保存标记</h1>
      <input v-model="draft.url" placeholder="URL" />
      <button @click="addParam">加参数</button>
      <p class="hint">{{ dirty ? '有未保存修改' : '尚无修改' }}</p>
      <p class="meta">顶层引用没有变，变的是内部字段。</p>
    </div>
  </div>
</template>
