<script setup>
import { ref, reactive } from 'vue'

const seq = ref(0)
const boxed = ref(0)

// TODO：把 state.seq 设为 seq，把 state.boxed 设为 [boxed]
const state = reactive({
  seq: 0,
  boxed: [0],
})

// 解构时 state.seq 已经被 reactive 属性访问解包，snapshot 保存的是值
const { seq: snapshot } = state

function readSeqValue() {
  return seq.value
}

function next() {
  // TODO：直接写 state.seq += 1
}

function setPlain() {
  // TODO：给 state.seq 赋普通值 10
}

function replaceRef() {
  // TODO：给 state.seq 赋一个新的 ref(20)
}

function bumpBoxed() {
  // TODO：通过 state.boxed[0].value 给数组里的 ref 加 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.5 · ref 在 reactive 里</p>
      <h1>ref 在 reactive 里自动解包</h1>
      <p class="hint">
        观察 reactive 对象的 ref 属性与数组元素中的 ref 在读写上的区别。
      </p>
      <p class="value">state.seq：<strong>{{ state.seq }}</strong></p>
      <p class="value">seq.value（外部 ref）：<strong>{{ readSeqValue() }}</strong></p>
      <p class="value">snapshot（解构值）：<strong>{{ snapshot }}</strong></p>
      <p class="value">boxed[0].value：<strong>{{ state.boxed[0].value }}</strong></p>
      <button type="button" @click="next">下一步</button>
      <button type="button" @click="setPlain">赋普通值 10</button>
      <button type="button" @click="replaceRef">换成新 ref(20)</button>
      <button type="button" @click="bumpBoxed">数组 ref 加 1</button>
    </section>
  </main>
</template>
