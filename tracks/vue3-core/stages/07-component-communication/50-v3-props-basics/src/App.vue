<script setup>
import { ref } from 'vue'
import GreetingCard from './components/GreetingCard.vue'

const retryCount = ref(0)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1.1 · props</p>
      <h1>父组件把数据传给子组件</h1>
      <p class="hint">
        子组件先声明 <code>defineProps</code>，父组件再通过属性把值传进来；数据默认是单向流动的。
      </p>
      <GreetingCard label="重试" :item-count="retryCount" />
      <div class="row">
        <button type="button" @click="retryCount++">retryCount +1</button>
      </div>
      <p class="small">父组件当前 retryCount：{{ retryCount }}</p>
    </section>
  </main>
</template>
