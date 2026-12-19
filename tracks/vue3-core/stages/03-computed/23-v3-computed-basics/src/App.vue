<script>
import { computed, ref } from 'vue'

export default {
  name: 'ComputedBasicsExercise',
  setup() {
    const method = ref('GET')

    // TODO：用 computed 派生徽章颜色 tone
    // GET → green，POST → orange，其余 → red
    const tone = computed(() => {
      return '#999'
    })

    // TODO：用 computed 派生徽章文字 label，把 method 转成大写
    const label = computed(() => {
      return '待实现'
    })

    // TODO：把 method、tone、label 返回给模板
    return {
      method,
      tone,
      label,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1.1 · computed</p>
      <h1>computed 是什么</h1>
      <p class="hint">
        让 <code>tone</code> 和 <code>label</code> 随着 <code>method</code> 自动变化。
      </p>
      <p class="value">
        当前方法：<span :style="{ color: tone }">{{ label }}</span>
      </p>
      <p class="controls">
        <button type="button" :disabled="method === 'GET'" @click="method = 'GET'">GET</button>
        <button type="button" :disabled="method === 'POST'" @click="method = 'POST'">POST</button>
        <button type="button" :disabled="method === 'DELETE'" @click="method = 'DELETE'">DELETE</button>
      </p>
    </section>
  </main>
</template>
