<script>
import { ref } from 'vue'

export default {
  name: 'NavSetupExercise',
  setup() {
    // TODO：声明 count = ref(0)
    // TODO：声明 add()，把 count.value 加一
    // TODO：返回 { count, add }
    return {}
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.1 · setup</p>
      <h1>setup：组件的入口</h1>
      <p class="hint">把状态和操作放进 setup，再返回给模板使用。</p>
      <p class="value">当前计数：{{ count ?? '待实现' }}</p>
      <button type="button" @click="add?.()">加一</button>
    </section>
  </main>
</template>
