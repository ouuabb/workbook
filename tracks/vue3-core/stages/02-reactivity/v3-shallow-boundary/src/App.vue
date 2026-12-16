<script setup>
import { shallowRef, shallowReactive, triggerRef } from 'vue'

const profile = shallowRef({ name: 'Ada', views: 0 })
const state = shallowReactive({
  top: 0,
  nested: { inner: 0 },
})

// TODO：完成三个函数
function bumpViews() {
  // TODO：profile.value.views += 1，然后 triggerRef(profile)
}

function bumpTop() {
  // TODO：state.top += 1
}

function bumpNested() {
  // TODO：state.nested.inner += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.6 · 浅层响应式</p>
      <h1>shallowRef 与 shallowReactive 的边界</h1>
      <p class="hint">
        浅层响应式只追踪第一层；深层改动需要 <code>triggerRef</code> 或整体替换。
      </p>
      <p class="value">
        views：<strong>{{ profile.views }}</strong>，top：<strong>{{ state.top }}</strong>，nested.inner：<strong>{{ state.nested.inner }}</strong>
      </p>
      <button type="button" @click="bumpViews">改 views 并 triggerRef</button>
      <button type="button" @click="bumpTop">顶层 +1</button>
      <button type="button" @click="bumpNested">嵌套 +1</button>
    </section>
  </main>
</template>
