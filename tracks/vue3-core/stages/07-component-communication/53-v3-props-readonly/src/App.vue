<script setup>
import { ref } from 'vue'
import CounterView from './components/CounterView.vue'

const count = ref(0)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1.4 · props 只读</p>
      <h1>子组件只能读 props</h1>
      <p class="hint">
        props 是父组件状态的快照式输入；子组件想改变它，只能通过事件请父组件来改。
      </p>
      <CounterView :count="count" @increment="count++" />
      <p class="small">父组件当前 count：{{ count }}</p>
    </section>
  </main>
</template>
