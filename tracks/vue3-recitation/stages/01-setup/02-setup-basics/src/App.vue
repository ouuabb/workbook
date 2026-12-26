<script setup>
import { ref } from 'vue'
import CounterChild from './CounterChild.vue'

const start = ref(1)
const lastChange = ref('还没有收到事件')
const childRef = ref(null)
const exposeLog = ref('还没有调用 expose')

function onChange(value) {
  lastChange.value = '收到 change：' + value
}

function callExposedIncrement() {
  if (childRef.value?.count !== undefined) {
    exposeLog.value = '尚未通过 expose 收窄可见成员（count 仍可见）'
    return
  }
  if (typeof childRef.value?.increment === 'function') {
    childRef.value.increment()
    exposeLog.value = '通过 expose 调用了 increment'
  } else {
    exposeLog.value = 'increment 还没有通过 expose 暴露'
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-1.1 · setup</p>
      <h1>setup 函数</h1>
      <p class="hint">
        子组件用 setup(props, context) 读取 props、读取 attrs 和 slots、暴露成员，并触发事件。
      </p>
      <p class="value">父组件传入的 start：<strong>{{ start }}</strong></p>
      <CounterChild
        ref="childRef"
        :start="start"
        data-from-parent="来自父组件的属性"
        @change="onChange"
      >
        <template #default>来自父组件的插槽</template>
      </CounterChild>
      <p class="value">父组件：{{ lastChange }}</p>
      <p class="value">expose 调用：{{ exposeLog }}</p>
      <button type="button" @click="start += 1">父组件 start +1</button>
      <button type="button" @click="callExposedIncrement">通过 expose 调用 increment</button>
    </section>
  </main>
</template>
