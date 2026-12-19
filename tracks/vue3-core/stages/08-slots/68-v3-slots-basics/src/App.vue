<script setup>
import { ref } from 'vue'
import InfoCard from './components/InfoCard.vue'

const showContent = ref(true)
const message = ref('来自父组件的消息 A')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-8.1.1 · 默认插槽</p>
      <h1>父组件把内容放进子组件</h1>
      <p class="hint">
        子组件用 <code>&lt;slot&gt;</code> 留出口，父组件把标签内部的内容传进去；没有传内容时显示后备文案。
      </p>
      <InfoCard>
        <template v-if="showContent">
          <p>来自父组件的消息：<strong>{{ message }}</strong></p>
        </template>
      </InfoCard>
      <div class="row">
        <button type="button" @click="showContent = !showContent">
          切换是否传入内容
        </button>
        <button type="button" @click="message = message.endsWith('A') ? '来自父组件的消息 B' : '来自父组件的消息 A'">
          改变 message
        </button>
      </div>
      <p class="small">当前是否传入内容：{{ showContent ? '是' : '否' }}</p>
    </section>
  </main>
</template>
