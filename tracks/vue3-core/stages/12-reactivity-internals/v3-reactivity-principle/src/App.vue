<script setup>
import { ref } from 'vue'
import { effect, reactive } from './miniReactivity'

const countLog = ref([])
const branchLog = ref([])
const state = reactive({ count: 0, name: 'Vue' })
const branch = reactive({ useA: true, a: 'A', b: 'B' })

function append(log, line) {
  log.value = [...log.value, line].slice(-8)
}

effect(() => {
  append(countLog, `count = ${state.count}`)
})

effect(() => {
  append(branchLog, `分支 = ${branch.useA ? branch.a : branch.b}`)
})
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-12.1.1 · 响应式原理</p>
      <h1>从 effect 到 track 与 trigger</h1>
      <p class="hint">
        补全 <code>src/miniReactivity.js</code>，让两个 <code>effect</code> 能重新执行：一个跟踪
        <code>state.count</code>，一个跟踪条件分支实际读取到的属性。
      </p>

      <div class="box">
        <h2>基础追踪</h2>
        <p class="small">当前 effect 只读 <code>state.count</code>；<code>state.name</code> 不在它的依赖里。</p>
        <div class="actions">
          <button @click="state.count += 1">count + 1</button>
          <button @click="state.name += '!'">改 name</button>
        </div>
        <ul class="log">
          <li v-for="(line, index) in countLog" :key="index">{{ line }}</li>
        </ul>
      </div>

      <div class="box">
        <h2>条件分支</h2>
        <p class="small">
          effect 读取 <code>useA</code>，再读取 <code>a</code> 或 <code>b</code>；切换分支后，旧分支的依赖应该被清理。
        </p>
        <div class="actions">
          <button @click="branch.useA = !branch.useA">切换分支</button>
          <button @click="branch.a += 'a'">改 a</button>
          <button @click="branch.b += 'b'">改 b</button>
        </div>
        <ul class="log">
          <li v-for="(line, index) in branchLog" :key="index">{{ line }}</li>
        </ul>
      </div>
    </section>
  </main>
</template>
