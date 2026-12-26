<script setup>
import { computed, ref, watch, watchEffect } from 'vue'

const score = ref(10)
const bonus = ref(0)
const stopped = ref(false)
const watchLog = ref([])
const effectLog = ref([])
const cleanupLog = ref([])
const asyncLog = ref([])
const asyncStopped = ref(false)

// TODO 1：watch score，把 `${oldValue} → ${newValue}` 追加到 watchLog，返回值保存到 stopWatch
let stopWatch = null

// TODO 2：watchEffect 读取 score 和 bonus，先在回调里捕获本轮总分（如 `const currentTotal = score.value + bonus.value`），
// 把 `总分 ${currentTotal}` 追加到 effectLog；在回调中用 onCleanup 注册清理，清理时把 `清理：总分 ${currentTotal}` 追加到 cleanupLog，
// 让清理日志记录的是上一轮的旧总分；返回值保存到 stopEffect
let stopEffect = null

// TODO 3：用 computed 实现 total，值为 score + bonus（页面会显示它）
const total = ref('待实现')

// TODO 4：调用 stopWatch 和 stopEffect 两个停止句柄，并把 stopped 置为 true
function stopAll() {}

// TODO 5：实现 createAsyncWatch：用 setTimeout 异步创建 watch(bonus, ...)，
// 变化时把 `异步 bonus → ${value}` 追加到 asyncLog，返回值保存到 stopAsync，并把 asyncStopped 置为 false；
// 创建前若已有 stopAsync 先停止旧 watcher（if (typeof stopAsync === 'function') stopAsync()），避免重复创建泄漏旧 watcher
let stopAsync = null
function createAsyncWatch() {}

// TODO 6：实现 stopAsyncWatch：用 if (typeof stopAsync === 'function') stopAsync() 停止异步 watcher，
// 未创建时点击不报错，并把 asyncStopped 置为 true
function stopAsyncWatch() {}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-4.3 · watch 与 watchEffect</p>
      <h1>watch 与 watchEffect 对照</h1>
      <p class="hint">
        watch 显式指定源；watchEffect 自动收集依赖并立即执行；纯计算结果交给 computed。
      </p>
      <p class="value">score：<strong>{{ score }}</strong>；bonus：<strong>{{ bonus }}</strong>；computed total：<strong>{{ total }}</strong></p>
      <div class="row">
        <button type="button" @click="score += 1">score +1</button>
        <button type="button" @click="bonus += 1">bonus +1</button>
        <button type="button" @click="stopAll">停止同步监听</button>
      </div>
      <p class="value">状态：{{ stopped ? '已停止' : '监听中' }}</p>
      <h2>watch 日志（新旧值）</h2>
      <ul class="logs">
        <li v-for="(item, index) in watchLog" :key="'w' + index">{{ item }}</li>
      </ul>
      <h2>watchEffect 日志（当前总分）</h2>
      <ul class="logs">
        <li v-for="(item, index) in effectLog" :key="'e' + index">{{ item }}</li>
      </ul>
      <h2>onCleanup 日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in cleanupLog" :key="'c' + index">{{ item }}</li>
      </ul>
      <h2>异步创建的 watcher</h2>
      <div class="row">
        <button type="button" @click="createAsyncWatch">创建异步 watcher</button>
        <button type="button" @click="stopAsyncWatch">停止异步 watcher</button>
      </div>
      <p class="value">异步 watcher：{{ asyncStopped ? '已停止' : '未停止' }}</p>
      <ul class="logs">
        <li v-for="(item, index) in asyncLog" :key="'a' + index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
