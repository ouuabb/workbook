<script>
import { computed, reactive, ref } from 'vue'

export default {
  name: 'ComputedCacheExercise',
  setup() {
    const count = ref(1)
    const tick = ref(0)
    const stats = reactive({ computedCalls: 0, methodCalls: 0 })

    // TODO：实现 doubled
    // 执行时先把 stats.computedCalls 加 1，再返回 count.value * 2
    const doubled = computed(() => {
      return '待实现'
    })

    // TODO：实现 doubledByMethod
    // 调用时先把 stats.methodCalls 加 1，再返回 count.value * 2
    function doubledByMethod() {
      return '待实现'
    }

    return {
      count,
      tick,
      stats,
      doubled,
      doubledByMethod,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1.2 · computed</p>
      <h1>computed 的缓存</h1>
      <p class="hint">
        比较 <code>computed</code> 和普通方法在“改数据”与“只重渲染”时的执行次数。
      </p>
      <p class="value">
        doubled：<strong>{{ doubled }}</strong> / method：<strong>{{ doubledByMethod() }}</strong>
        / count：<strong>{{ count }}</strong>
      </p>
      <p>computed 执行 {{ stats.computedCalls }} 次 · method 执行 {{ stats.methodCalls }} 次</p>
      <p class="controls">
        <button type="button" @click="count++">改 count</button>
        <button type="button" @click="tick++">只重渲染（{{ tick }}）</button>
      </p>
    </section>
  </main>
</template>
