<script setup>
import { computed, ref } from 'vue'
import { effect as miniEffect, reactive as miniReactive } from './mini-reactivity'

const state = miniReactive({
  count: 0,
  text: 'hi',
  show: true,
  other: 0,
  nested: { value: 0 },
})
const logs = ref([])
const iterationLogs = ref([])
const nestedLogs = ref([])
const nestedValueLogs = ref([])

// 独立视图刷新：只用于让 Vue 重新渲染“当前状态”调试行，
// 不参与 miniReactive 的依赖收集，也不改变 miniReactive 的教学实现。
const viewTick = ref(0)
const stateView = computed(() => {
  void viewTick.value
  return {
    count: state.count,
    text: state.text,
    show: state.show,
    other: state.other,
    nestedValue: state.nested.value,
  }
})
const proxyReused = computed(() => {
  void viewTick.value
  return state.nested === state.nested
})

const iterState = miniReactive({
  list: [1],
  map: new Map([['a', 1]]),
  set: new Set(['x']),
})
const nestedState = miniReactive({ outer: 0, inner: 0 })
const nestedView = computed(() => {
  void viewTick.value
  return { outer: nestedState.outer, inner: nestedState.inner }
})

function refreshView() {
  viewTick.value += 1
}

const mainRunner = miniEffect(() => {
  logs.value.push(state.show ? 'show: ' + state.count : 'hidden')
})

miniEffect(() => {
  const items = []
  for (const item of iterState.list) items.push(item)
  iterationLogs.value.push('array: ' + items.join(','))
})

miniEffect(() => {
  const entries = []
  for (const [key, value] of iterState.map.entries()) entries.push(key + '=' + value)
  iterationLogs.value.push('map: ' + entries.join(','))
})

miniEffect(() => {
  const values = []
  for (const value of iterState.set) values.push(value)
  iterationLogs.value.push('set: ' + values.join(','))
})

let innerCreated = false
miniEffect(() => {
  if (!innerCreated) {
    innerCreated = true
    miniEffect(() => {
      nestedLogs.value.push('inner: ' + nestedState.inner)
    })
  }
  nestedLogs.value.push('outer: ' + nestedState.outer)
})

miniEffect(() => {
  nestedValueLogs.value.push('nested.value: ' + state.nested.value)
})

function incrementCount() {
  state.count += 1
  refreshView()
}

function changeText() {
  state.text += '!'
  refreshView()
}

function toggleShow() {
  state.show = !state.show
  refreshView()
}

function incrementOther() {
  state.other += 1
  refreshView()
}

function assignSameCount() {
  state.count = state.count
  refreshView()
}

function rerunMainEffect() {
  mainRunner()
  refreshView()
}

function incrementNestedValue() {
  state.nested.value += 1
  refreshView()
}

let listValue = 1
function pushListItem() {
  listValue += 1
  iterState.list.push(listValue)
  refreshView()
}

let mapValue = 1
function addMapEntry() {
  mapValue += 1
  iterState.map.set(String.fromCharCode(96 + mapValue), mapValue)
  refreshView()
}

let setValue = 0
function addSetItem() {
  setValue += 1
  iterState.set.add(String.fromCharCode(120 + setValue))
  refreshView()
}

function incrementOuter() {
  nestedState.outer += 1
  refreshView()
}

function incrementInner() {
  nestedState.inner += 1
  refreshView()
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-12.1 · 响应式原理</p>
      <h1>响应式原理</h1>
      <p class="hint">
        effect 读取时收集依赖，数据变化时 trigger 重跑；重跑前清理旧依赖。
      </p>
      <p class="value">
        当前状态：count {{ stateView.count }}；text {{ stateView.text }}；show {{ stateView.show }}；other {{ stateView.other }}
      </p>
      <p class="hint">
        当前状态行由独立的视图刷新机制驱动，只为让 Vue 重新渲染调试显示；miniReactive 的依赖收集仍只看下面各组 miniEffect 日志。
      </p>

      <h2>1. 主 effect 与重复调用</h2>
      <div class="row">
        <button type="button" @click="incrementCount">count +1</button>
        <button type="button" @click="changeText">改 text</button>
        <button type="button" @click="toggleShow">切换 show</button>
        <button type="button" @click="incrementOther">other +1</button>
        <button type="button" @click="assignSameCount">state.count = state.count（同值）</button>
        <button type="button" @click="rerunMainEffect">再次调用主 effect runner</button>
      </div>
      <h2>主 effect 日志</h2>
      <ul class="logs">
        <li v-for="(item, index) in logs" :key="index">{{ item }}</li>
      </ul>

      <h2>2. 迭代键追踪（数组 / Map / Set）</h2>
      <div class="row">
        <button type="button" @click="pushListItem">数组 push</button>
        <button type="button" @click="addMapEntry">Map set</button>
        <button type="button" @click="addSetItem">Set add</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in iterationLogs" :key="index">{{ item }}</li>
      </ul>

      <h2>3. 嵌套 effect 与 activeEffect 栈恢复</h2>
      <p class="value">
        嵌套状态：outer {{ nestedView.outer }}；inner {{ nestedView.inner }}
      </p>
      <div class="row">
        <button type="button" @click="incrementOuter">外层 outer +1</button>
        <button type="button" @click="incrementInner">内层 inner +1</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in nestedLogs" :key="index">{{ item }}</li>
      </ul>

      <h2>4. 深层 Proxy 复用与 nested.value</h2>
      <p class="value">
        state.nested === state.nested：<strong>{{ proxyReused }}</strong>；nested.value：<strong>{{ stateView.nestedValue }}</strong>
      </p>
      <div class="row">
        <button type="button" @click="incrementNestedValue">nested.value +1</button>
      </div>
      <ul class="logs">
        <li v-for="(item, index) in nestedValueLogs" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>
