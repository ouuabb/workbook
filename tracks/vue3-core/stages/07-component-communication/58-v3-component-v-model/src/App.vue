<script setup>
import { ref } from 'vue'
import BaseInput from './components/BaseInput.vue'

const name = ref('')
const manual = ref('')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.1 · 组件 v-model</p>
      <h1>v-model 展开成一个 prop 加一个事件</h1>
      <p class="hint">
        <code>v-model="x"</code> 等价于 <code>:model-value="x"</code> 和
        <code>@update:model-value="x = $event"</code>。
      </p>
      <div class="box">
        <p class="small">v-model 写法：{{ name || '（空）' }}</p>
        <BaseInput v-model="name" />
      </div>
      <div class="box">
        <p class="small">手写展开式：{{ manual || '（空）' }}</p>
        <BaseInput :model-value="manual" @update:model-value="manual = $event" />
      </div>
    </section>
  </main>
</template>
