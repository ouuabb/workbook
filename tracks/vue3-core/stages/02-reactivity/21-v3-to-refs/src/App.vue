<script setup>
import { reactive, toRefs } from 'vue'

const state = reactive({ total: 0, lastUrl: '' })

// TODO：用 toRefs(state) 解构出 total 和 lastUrl，替换下面两个占位
const total = 0
const lastUrl = ''

function record(url) {
  state.total += 1
  state.lastUrl = url
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.3.3 · toRefs</p>
      <h1>toRefs 是什么</h1>
      <p class="hint">
        <code>toRefs</code> 把每个属性转成 ref，解构后仍与源对象同步。
      </p>
      <p class="value">{{ total }} 次 · 最近 {{ lastUrl || '无' }}</p>
      <button type="button" @click="record('/get')">记一次</button>
    </section>
  </main>
</template>
