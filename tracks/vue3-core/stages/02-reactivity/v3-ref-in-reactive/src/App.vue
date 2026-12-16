<script setup>
import { ref, reactive } from 'vue'

const state = reactive({
  // TODO：把 seq 改成 ref(0)
  seq: 0,
  items: [],
})

// TODO：实现 next，用 state.seq += 1 推进，不要写 state.seq.value
function next() {
  // TODO
}

function addItem() {
  state.items.push('item')
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.5 · ref 在 reactive 里</p>
      <h1>ref 在 reactive 里自动解包</h1>
      <p class="hint">
        ref 作为 <code>reactive</code> 对象的属性时，读和写都会被自动解包。
      </p>
      <p class="value">
        seq：<strong>{{ state.seq }}</strong>，items：<strong>{{ state.items.length }}</strong>
      </p>
      <button type="button" @click="next">下一步</button>
      <button type="button" @click="addItem">加项</button>
    </section>
  </main>
</template>
