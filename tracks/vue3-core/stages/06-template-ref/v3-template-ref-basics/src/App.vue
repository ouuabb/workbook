<script setup>
import { onMounted, ref } from 'vue'

const inputEl = ref(null)
const firstRead = inputEl.value
const message = ref('尚未聚焦')

onMounted(() => {
  // TODO：让输入框在挂载后自动聚焦
})

function focusInput() {
  // TODO：通过 inputEl.value 再次调用 focus()
}

function onFocus() {
  message.value = '已聚焦'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1.1 · 模板 ref</p>
      <h1>模板 ref 是什么</h1>
      <p class="hint">
        给元素写上 <code>ref="inputEl"</code>，脚本里的同名 ref 就能接住这个真实 DOM 元素。
      </p>
      <p class="value">状态：<strong>{{ message }}</strong></p>
      <p class="small">
        setup 顶层读取 <code>inputEl.value</code> 的结果：{{ firstRead === null ? 'null' : firstRead }}
      </p>
      <div class="row">
        <input ref="inputEl" placeholder="页面打开后应自动聚焦" @focus="onFocus" />
        <button type="button" @click="focusInput">聚焦输入框</button>
      </div>
      <p class="small">提示：在 setup 顶层读取时模板还没有渲染，所以拿到的是 null。</p>
    </section>
  </main>
</template>
