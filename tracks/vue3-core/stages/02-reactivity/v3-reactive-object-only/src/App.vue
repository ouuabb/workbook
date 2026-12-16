<script setup>
import { reactive } from 'vue'

// TODO：把下面的错误示范改造成对象容器
// const box = reactive({ value: 0 })
// reactive(0) 会把 0 原样返回，不是响应式
const primitive = reactive(0)

// TODO：实现 increment，让 box.value 加 1
function increment() {
  // TODO
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.2 · reactive 只能接收对象</p>
      <h1>reactive 只能接收对象</h1>
      <p class="hint">
        <code>reactive</code> 需要对象才能挂上 Proxy；基本类型请改用 <code>ref</code> 或包进对象。
      </p>
      <!-- TODO：把 primitive 改成 box.value -->
      <p class="value">box.value：<strong>{{ primitive }}</strong></p>
      <button type="button" @click="increment">加 1</button>
    </section>
  </main>
</template>
