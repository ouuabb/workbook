<script>
import { computed, ref } from 'vue'

export default {
  name: 'WritableComputedExercise',
  setup() {
    const timeoutMs = ref(1000)

    const timeoutSeconds = computed({
      get() {
        // TODO：把 timeoutMs 换算成秒（四舍五入）
        return 0
      },
      set(seconds) {
        // TODO：把输入转成数字
        // 有限且 >= 0 时乘 1000 写回 timeoutMs，否则写 0
      },
    })

    function setNoTimeout() {
      timeoutMs.value = 0
    }

    return {
      timeoutMs,
      timeoutSeconds,
      setNoTimeout,
    }
  },
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1.4 · computed</p>
      <h1>可写 computed 的 get 与 set</h1>
      <p class="hint">
        输入框用秒，底层状态存毫秒；写回源状态由 <code>set</code> 完成。
      </p>
      <p class="value">
        输入秒数：
        <input v-model.number="timeoutSeconds" type="number" min="0" />
      </p>
      <p class="value">
        {{ timeoutMs === 0 ? '不设超时' : `超时 ${timeoutMs} ms` }}
      </p>
      <p class="controls">
        <button type="button" @click="setNoTimeout">设为不超时</button>
      </p>
    </section>
  </main>
</template>
