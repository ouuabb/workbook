<script>
import { computed, ref } from 'vue'

export default {
  name: 'ComputedVsMethodExercise',
  setup() {
    const entries = ref([
      { id: 1, ok: true, ms: 120 },
      { id: 2, ok: false, ms: 1500 },
    ])
    const tick = ref(0)
    const total = computed(() => entries.value.length)

    // TODO：实现 successRate
    // 用 computed 计算成功占比（四舍五入），total 为 0 时返回 0
    // 在 getter 开头 console.log('computed: successRate')
    const successRate = computed(() => {
      return '待实现'
    })

    // TODO：实现带参数的 formatDuration(ms)
    // < 1000 返回 \`\${ms}ms\`，否则换算成秒并保留两位小数
    // 在函数开头 console.log('method: formatDuration', ms)
    function formatDuration(ms) {
      return '待实现'
    }

    function toggleFirst() {
      entries.value[0].ok = !entries.value[0].ok
    }

    return {
      entries,
      tick,
      total,
      successRate,
      formatDuration,
      toggleFirst,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1.3 · computed / method</p>
      <h1>computed 与 method 的区别</h1>
      <p class="hint">
        聚合结果交给 <code>computed</code>，逐条格式化交给带参数的 method。
      </p>
      <p class="value">成功率：<strong>{{ successRate }}%</strong></p>
      <ul>
        <li v-for="entry in entries" :key="entry.id">
          {{ entry.id }} · {{ entry.ok ? '成功' : '失败' }} · {{ formatDuration(entry.ms) }}
        </li>
      </ul>
      <p class="controls">
        <button type="button" @click="toggleFirst">切换第一条状态</button>
        <button type="button" @click="tick++">只重渲染（{{ tick }}）</button>
      </p>
    </section>
  </main>
</template>
