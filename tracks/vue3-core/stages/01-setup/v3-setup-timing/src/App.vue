<script>
import { ref, onMounted } from 'vue'

export default {
  name: 'SetupTimingExercise',
  setup() {
    const order = ref([])

    // TODO：完成本练习
    // 1. 在这里把 'setup' 放进 order（记得用 order.value）
    // 2. 用 onMounted 注册回调，把 'mounted' 放进 order
    // 3. 保留下面的 return { order }，模板需要读取它

    return { order }
  },
  beforeCreate() {
    this.order?.push?.('beforeCreate')
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.1.2 · setup 的执行时机</p>
      <h1>setup 的执行时机</h1>
      <p class="hint">
        按真实执行顺序记录 <code>setup</code>、<code>beforeCreate</code> 和 <code>mounted</code>。
      </p>
      <p class="value">执行顺序：<strong>{{ order.join(' → ') || '待实现' }}</strong></p>
    </section>
  </main>
</template>
