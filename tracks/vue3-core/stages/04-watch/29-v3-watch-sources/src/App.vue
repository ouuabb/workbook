<script>
import { reactive, ref, watch } from 'vue'

export default {
  name: 'V3WatchSources',
  setup() {
    const keyword = ref('')
    const filters = reactive({ method: 'all', okOnly: false })
    const logs = ref([])

    // TODO: 分别建立 ref 源、getter 源、数组源三条 watch，
    // 回调里用 logs.value.push(...) 记录来源与值。

    return { keyword, filters, logs }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.2 · watch 的四种源</p>
      <h1>三种监听源对照</h1>
      <input v-model="keyword" placeholder="输入关键字" />
      <select v-model="filters.method">
        <option value="all">all</option>
        <option value="get">get</option>
      </select>
      <label><input v-model="filters.okOnly" type="checkbox" /> 只看成功</label>
      <ul>
        <li v-for="(log, i) in logs" :key="i">{{ log }}</li>
      </ul>
    </div>
  </div>
</template>
