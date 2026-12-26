<script setup>
import { reactive, ref, toRefs } from 'vue'

const raw = {
  name: '小林',
  city: '杭州',
  nested: { level: 1 },
}
const state = reactive(raw)
const refreshTick = ref(0)

// 普通解构拿到的是当前值快照，不会随源对象更新
const { name: nameSnapshot } = state

// TODO 1：用 toRefs 解构 state 得到保持响应式的 name ref，并替换下面的占位
const name = '待实现'

// TODO 2：通过 state 代理把城市改成“上海”
function changeCity() {}

// TODO 3：让 state.nested.level 加 1
function changeNested() {}

// TODO 4：通过解构出的 name ref 改成“小王”
function rename() {}

// 直接改原对象，不经过代理，不会触发更新
function changeRawName() {
  raw.name = raw.name === '原对象改名' ? '小林' : '原对象改名'
}

// 修改响应式数据引起重新渲染，重新读取 state.name 和 raw.name
function refreshView() {
  refreshTick.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-2.2 · reactive</p>
      <h1>reactive 与 toRefs</h1>
      <p class="hint">
        reactive 代理不复制原对象，只有通过代理读写才收集或触发依赖；解构会拿到快照，用 toRefs 可以保留响应式。
      </p>
      <p class="value">state.name：<strong>{{ state.name }}</strong>；raw.name：<strong>{{ raw.name }}</strong></p>
      <p class="value">toRefs 解构出的 name：<strong>{{ name }}</strong>；普通解构快照 nameSnapshot：<strong>{{ nameSnapshot }}</strong></p>
      <p class="value">城市：<strong>{{ state.city }}</strong></p>
      <p class="value">嵌套 level：<strong>{{ state.nested.level }}</strong></p>
      <p class="value">刷新次数：<strong>{{ refreshTick }}</strong></p>
      <div class="row">
        <button type="button" @click="changeCity">改城市</button>
        <button type="button" @click="changeNested">嵌套 level +1</button>
        <button type="button" @click="rename">改名</button>
      </div>
      <div class="row">
        <button type="button" @click="changeRawName">直接改 raw.name</button>
        <button type="button" @click="refreshView">刷新显示</button>
      </div>
    </section>
  </main>
</template>
