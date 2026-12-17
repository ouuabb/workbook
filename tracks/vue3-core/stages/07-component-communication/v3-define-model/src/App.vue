<script setup>
import { ref } from 'vue'
import BaseInput from './components/BaseInput.vue'

const name = ref('')
const title = ref('')

function reset() {
  name.value = ''
  title.value = ''
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.6 · defineModel</p>
      <h1>用 defineModel 声明组件 v-model</h1>
      <p class="hint">
        <code>BaseInput.vue</code> 现在只用 props 读取输入框初值，输入不会回写父组件。把只读 props 换成
        <code>defineModel()</code> 与 <code>defineModel('title')</code>。
      </p>
      <div class="box">
        <p class="small">正文：{{ name || '（空）' }}</p>
        <p class="small">标题：{{ title || '（空）' }}</p>
        <BaseInput v-model="name" v-model:title="title" />
        <div class="row">
          <button @click="reset">重置示例</button>
        </div>
      </div>
    </section>
  </main>
</template>
