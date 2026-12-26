<script setup>
import { reactive, ref, watch } from 'vue'

const keyword = ref('')
const user = reactive({ profile: { name: '小林', city: '杭州' } })
const tick = ref(0)
const runId = ref(0)
const firstName = ref('林')
const lastName = ref('小')

const keywordLog = ref([])
const profileLog = ref([])
const deepLog = ref([])
const tickLog = ref([])
const asyncLog = ref([])
const arrayLog = ref([])
const stopped = ref(false)
const runStopped = ref(false)

// TODO 1：watch keyword，开启 { immediate: true }，把 `${oldValue} → ${newValue}` 追加到 keywordLog

// TODO 2：用 getter 源 () => user.profile，变化时把 `profile 换成了 ${newValue.name}` 追加到 profileLog

// TODO 3：用 reactive 源直接监听 user（reactive 默认深层监听），
// 变化时把 `name 变成 ${value.profile.name}（old 与 new 同引用：${oldValue === value}）` 追加到 deepLog

// TODO 4：把监听 tick 的返回值保存到 stopTick；tick 变化时把新值追加到 tickLog
let stopTick = null
watch(tick, () => {})

// TODO 5：监听 runId；回调写“开始 N”，setTimeout 600ms 后写“完成 N”，
// 用 onCleanup 清理定时器并写“清理 N”，并把返回值保存到 stopRun
let stopRun = null

// TODO 6：用数组源 [firstName, lastName] 监听，
// 把 `${oldValue[0]}${oldValue[1]} → ${newValue[0]}${newValue[1]}` 追加到 arrayLog

function changeProfile() {
  user.profile = { name: '小王', city: '上海' }
}

function renameProfile() {
  user.profile.name = user.profile.name === '新名字' ? '小林' : '新名字'
}

function stopWatchingTick() {
  if (typeof stopTick === 'function') {
    stopTick()
    stopped.value = true
  }
}

function runTask() {
  runId.value += 1
}

// TODO 7：实现 stopRunTask：调用 stopRun 停止监听 runId，并把 runStopped 置为 true
function stopRunTask() {}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-4.1 · watch</p>
      <h1>watch 侦听器</h1>
      <p class="hint">
        watch 显式指定源；immediate 立即执行，reactive 源默认深层监听，onCleanup 清理异步副作用。
      </p>
      <h2>1. ref 源与 immediate</h2>
      <label>
        关键词
        <input v-model="keyword" aria-label="关键词" placeholder="输入关键词" />
      </label>
      <ul class="logs">
        <li v-for="(item, index) in keywordLog" :key="index">{{ item }}</li>
      </ul>
      <h2>2. getter 源与 reactive 源</h2>
      <p class="value">profile：<strong>{{ user.profile.name }} / {{ user.profile.city }}</strong></p>
      <div class="row">
        <button type="button" @click="changeProfile">换 profile</button>
        <button type="button" @click="renameProfile">改名字</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in profileLog" :key="'p' + index">{{ item }}</li>
        <li v-for="(item, index) in deepLog" :key="'d' + index">{{ item }}</li>
      </ul>
      <h2>3. 停止句柄</h2>
      <p class="value">tick：<strong>{{ tick }}</strong>；{{ stopped ? '已停止监听' : '监听中' }}</p>
      <div class="row">
        <button type="button" @click="tick += 1">tick +1</button>
        <button type="button" @click="stopWatchingTick">停止监听 tick</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in tickLog" :key="'t' + index">{{ item }}</li>
      </ul>
      <h2>4. 异步清理与停止</h2>
      <div class="row">
        <button type="button" @click="runTask">运行任务</button>
        <button type="button" @click="stopRunTask">停止任务监听</button>
      </div>
      <p class="value">任务监听：{{ runStopped ? '已停止' : '监听中' }}</p>
      <ul class="logs">
        <li v-for="(item, index) in asyncLog" :key="'a' + index">{{ item }}</li>
      </ul>
      <h2>5. 数组源</h2>
      <div class="row">
        <label>
          姓
          <input v-model="firstName" aria-label="姓" />
        </label>
        <label>
          名
          <input v-model="lastName" aria-label="名" />
        </label>
        <button type="button" @click="firstName = firstName === '林' ? '王' : '林'">换姓</button>
        <button type="button" @click="lastName = lastName === '小' ? '大' : '小'">换名</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in arrayLog" :key="'r' + index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
