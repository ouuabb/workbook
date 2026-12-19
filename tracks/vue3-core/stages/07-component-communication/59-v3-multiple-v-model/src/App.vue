<script setup>
import { ref } from 'vue'
import NameFields from './components/NameFields.vue'

const firstName = ref('')
const lastName = ref('')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.2 · 多个 v-model</p>
      <h1>给每个 v-model 起一个名字</h1>
      <p class="hint">
        写 <code>v-model:first="firstName"</code> 时，子组件接收 <code>first</code> prop，并发出
        <code>update:first</code> 事件。
      </p>
      <NameFields v-model:first="firstName" v-model:last="lastName" />
      <p class="value">
        父组件回显：<strong>{{ firstName || '名' }} {{ lastName || '姓' }}</strong>
      </p>
    </section>
  </main>
</template>
