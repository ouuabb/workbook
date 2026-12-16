<script>
import { ref } from 'vue'

export default {
  name: 'NormalCounter',
  setup() {
    const count = ref(0)

    function increment() {
      count.value += 1
    }

    // TODO：显式 return { count, increment }，否则模板拿不到成员
    return {}
  },
}
</script>

<template>
  <section class="panel">
    <p class="eyebrow">普通 setup()</p>
    <p class="value">count：<strong>{{ count }}</strong></p>
    <button type="button" @click="increment">加 1</button>
  </section>
</template>
