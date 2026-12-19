<script>
import { ref, computed } from 'vue'

export default {
  name: 'SetupReturnExercise',
  setup() {
    // TODO：完成本练习
    // 1. 创建 count = ref(0)
    // 2. 创建 double = computed(() => count.value * 2)
    // 3. 实现 increment：count.value 加 1
    // 4. 返回 { count, double, increment }，删掉占位

    return { count: '待实现', double: '待实现', increment: undefined }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-1.1.4 · setup 的返回值</p>
      <h1>setup 的返回值如何暴露给模板</h1>
      <p class="hint">
        返回对象里的成员进入模板作用域，顶层 ref 在模板中自动解包。
      </p>
      <p class="value">
        count：<strong>{{ count }}</strong>，double：<strong>{{ double }}</strong>
      </p>
      <button type="button" :disabled="typeof increment !== 'function'" @click="increment">
        加 1
      </button>
    </section>
  </main>
</template>
