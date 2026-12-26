<script setup>
import { ref } from 'vue'
import TimerLab from './TimerLab.vue'
import { useCounter } from './useCounter'
import { useSharedCounter } from './useSharedCounter'

// useCounter 是纯状态工厂，在 script setup 顶层调用可以拿到响应式状态
const {
  count: firstCount,
  double: firstDouble,
  increment: incrementFirst,
  reset: resetFirst,
} = useCounter(0)
const {
  count: secondCount,
  double: secondDouble,
  increment: incrementSecond,
  reset: resetSecond,
} = useCounter(5)

// 模块顶层状态：两次调用共享同一份 count
const {
  count: sharedACount,
  increment: incrementSharedA,
  reset: resetSharedA,
} = useSharedCounter()
const {
  count: sharedBCount,
  increment: incrementSharedB,
  reset: resetSharedB,
} = useSharedCounter()

const callbackLog = ref([])
const timerLog = ref([])
const showTimer = ref(true)

function readValue(value) {
  return value && typeof value === 'object' && 'value' in value ? value.value : value
}

function runCounterInCallback() {
  // 事件回调里调用纯状态工厂 useCounter 也能正常工作
  const created = useCounter(10)
  callbackLog.value.push(
    '在事件回调里调用 useCounter(10)：count=' + readValue(created.count) + '，double=' + readValue(created.double),
  )
}

function addTimerLog(message) {
  timerLog.value.push(message)
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-9.1 · 组合式函数</p>
      <h1>组合式函数</h1>
      <p class="hint">
        组合式函数把状态与操作一起返回；每个调用方得到独立状态，模块顶层状态则被所有调用方共享。
      </p>

      <h2>1. 两个独立的 useCounter</h2>
      <div class="panel-card">
        <p class="value">第一个：count {{ firstCount }} / double {{ firstDouble }}</p>
        <div class="row">
          <button type="button" @click="incrementFirst">第一个 +1</button>
          <button type="button" @click="resetFirst">第一个 reset</button>
        </div>
      </div>
      <div class="panel-card">
        <p class="value">第二个：count {{ secondCount }} / double {{ secondDouble }}</p>
        <div class="row">
          <button type="button" @click="incrementSecond">第二个 +1</button>
          <button type="button" @click="resetSecond">第二个 reset</button>
        </div>
      </div>

      <h2>2. 在事件回调中调用纯状态工厂</h2>
      <p class="hint">
        useCounter 只依赖 reactive 和 computed，不依赖组件实例，因此放在事件回调或定时器里也能工作。
      </p>
      <div class="row">
        <button type="button" @click="runCounterInCallback">在事件回调里调用 useCounter(10)</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in callbackLog" :key="index">{{ item }}</li>
      </ul>

      <h2>3. 模块级共享状态</h2>
      <p class="hint">状态建在模块顶层时，两次 useSharedCounter() 读取同一份 count。</p>
      <div class="panel-card">
        <p class="value">实例 A：count {{ sharedACount }}</p>
        <div class="row">
          <button type="button" @click="incrementSharedA">实例 A +1</button>
          <button type="button" @click="resetSharedA">实例 A reset</button>
        </div>
      </div>
      <div class="panel-card">
        <p class="value">实例 B：count {{ sharedBCount }}</p>
        <div class="row">
          <button type="button" @click="incrementSharedB">实例 B +1</button>
          <button type="button" @click="resetSharedB">实例 B reset</button>
        </div>
      </div>

      <h2>4. useTimer 与卸载清理</h2>
      <p class="hint">
        useTimer 在函数内调用 onUnmounted，依赖组件实例，所以放在 TimerLab.vue 的 script setup 顶层。
      </p>
      <div class="row">
        <button type="button" @click="showTimer = !showTimer">
          {{ showTimer ? '卸载计时器面板' : '重新挂载计时器面板' }}
        </button>
      </div>
      <TimerLab v-if="showTimer" :on-log="addTimerLog" />
      <ul class="logs">
        <li v-for="(item, index) in timerLog" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
