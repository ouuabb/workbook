<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchGetter',
  setup() {
    const form = ref({ url: '', method: 'GET' })
    const tip = ref('')

    // TODO: 用 getter 源监听 form.value.url，更新 tip。

    return { form, tip }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.6 · watch 监听对象属性</p>
      <h1>只监听 URL</h1>
      <input v-model="form.url" placeholder="URL" />
      <select v-model="form.method">
        <option>GET</option>
        <option>POST</option>
      </select>
      <p class="hint">{{ tip || '只监听 URL，换方法不会触发' }}</p>
    </div>
  </div>
</template>
