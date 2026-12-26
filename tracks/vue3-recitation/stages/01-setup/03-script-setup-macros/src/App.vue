<script setup>
import { ref } from 'vue'
import MacroChild from './MacroChild.vue'

const childRef = ref(null)
const model = ref()
const step = ref()
const events = ref([])

function resetChild() {
  if (typeof childRef.value?.reset === 'function') {
    childRef.value.reset()
    events.value.push('父组件调用了 reset')
  } else {
    events.value.push('reset 还没有暴露')
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-1.2 · script setup</p>
      <h1>script setup 与编译宏</h1>
      <p class="hint">
        顶层绑定自动暴露给模板；props、emits、model、expose 通过编译宏声明。
      </p>
      <MacroChild
        ref="childRef"
        v-model="model"
        v-model:step="step"
        title="背诵卡"
        @change="events.push('收到 change：' + $event)"
      />
      <p class="value">
        父组件 model：{{ model === undefined ? '（等待子组件同步）' : model }}；step：{{ step === undefined ? '（等待子组件同步）' : step }}
      </p>
      <button type="button" @click="resetChild">调用子组件 reset</button>
      <h2>父组件事件日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in events" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
