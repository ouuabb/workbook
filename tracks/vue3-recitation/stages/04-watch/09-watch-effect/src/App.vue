<script setup>
import { ref, watchEffect } from 'vue'

const count = ref(0)
const message = ref('hi')
const search = ref('')
const enabled = ref(true)
const base = ref(1)
const late = ref(10)
const stopped = ref(false)
const paused = ref(false)

const autoLog = ref([])
const asyncLog = ref([])
const filteredLog = ref([])
const awaitLog = ref([])

// TODO 1：watchEffect 自动读取 count 和 message，追加 `${count.value} / ${message.value}` 到 autoLog，
// 并把返回值保存到 stopAuto
let stopAuto = null

// TODO 2：用 watchEffect((onCleanup) => { ... }) 自动追踪 search，模拟会被后续输入淘汰的异步请求：
// 先保存当前搜索词 query，用 setTimeout 300ms 后写“结果：query”；
// onCleanup 里 clearTimeout 并写“清理：query”；把返回值保存到 stopSearch
let stopSearch = null

// TODO 3：watchEffect 读取 enabled；true 时读取 count 写 `查询 count=${count.value}`，
// false 时只写“已关闭，跳过查询”；把返回值保存到 stopFiltered
let stopFiltered = null

// TODO 4：watchEffect 读取 base，await Promise.resolve() 之后再读取 late，把 `base / late` 追加到 awaitLog；
// 把返回值保存到 stopAwait
let stopAwait = null

// TODO 5：实现 stopAutoEffect，调用 stopAuto、stopSearch、stopFiltered、stopAwait 四个停止句柄，
// 并把 stopped 置为 true
function stopAutoEffect() {}

// TODO 6：实现 pauseAutoEffect 和 resumeAutoEffect：
// 分别对 stopAuto 调用 pause() 和 resume()，并维护 paused 状态
function pauseAutoEffect() {}

function resumeAutoEffect() {}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-4.2 · watchEffect</p>
      <h1>watchEffect 自动追踪</h1>
      <p class="hint">
        watchEffect 立即执行并自动收集同步依赖；异步任务用 onCleanup 清理。防抖和去重交给 watch。
      </p>
      <h2>1. 自动收集多个依赖</h2>
      <div class="row">
        <label>
          count
          <input type="number" v-model.number="count" aria-label="count" />
        </label>
        <label>
          message
          <input v-model="message" aria-label="message" />
        </label>
        <button type="button" @click="stopAutoEffect">停止自动监听</button>
        <button type="button" @click="pauseAutoEffect">暂停自动监听</button>
        <button type="button" @click="resumeAutoEffect">恢复自动监听</button>
      </div>
      <p class="value">状态：{{ stopped ? '已停止' : paused ? '已暂停' : '监听中' }}</p>
      <ul class="logs">
        <li v-for="(item, index) in autoLog" :key="index">{{ item }}</li>
      </ul>
      <h2>2. 异步与清理</h2>
      <label>
        搜索词
        <input v-model="search" aria-label="搜索词" placeholder="输入搜索词" />
      </label>
      <ul class="logs">
        <li v-for="(item, index) in asyncLog" :key="'a' + index">{{ item }}</li>
      </ul>
      <h2>3. 条件分支</h2>
      <label>
        <span><input type="checkbox" v-model="enabled" /> 开启查询</span>
      </label>
      <button type="button" @click="count += 1">count +1</button>
      <ul class="logs">
        <li v-for="(item, index) in filteredLog" :key="'f' + index">{{ item }}</li>
      </ul>
      <h2>4. await 之后的读取</h2>
      <div class="row">
        <label>
          base
          <input type="number" v-model.number="base" aria-label="base" />
        </label>
        <label>
          late
          <input type="number" v-model.number="late" aria-label="late" />
        </label>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in awaitLog" :key="'w' + index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
