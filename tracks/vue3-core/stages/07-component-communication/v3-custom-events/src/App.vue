<script setup>
import { ref } from 'vue'
import Stepper from './components/Stepper.vue'

const count = ref(0)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.2.1 · 自定义事件</p>
      <h1>子组件用 emit 通知父组件</h1>
      <p class="hint">
        子组件只负责说明“发生了什么”，由父组件监听事件并决定怎样更新状态。
      </p>
      <Stepper :value="count" @change="count = $event" />
      <p class="small">父组件当前 count：{{ count }}</p>
      <p class="small">可以临时删掉 @change 再点按钮对比。</p>
    </section>
  </main>
</template>
