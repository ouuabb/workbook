<script setup>
import { ref } from 'vue'
import Child from './Child.vue'

const show = ref(true)
const logs = ref([])
function record(message) {
  logs.value.push(message)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-5.1 · 生命周期</p>
      <h1>生命周期：在固定时机干活</h1>
      <button type="button" @click="show = !show">切换子组件</button>
      <Child v-if="show" :label="'A'" @log="record" />
      <ul>
        <li v-for="(log, index) in logs" :key="index">{{ log }}</li>
      </ul>
    </section>
  </main>
</template>
