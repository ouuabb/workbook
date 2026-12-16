<script setup>
import { nextTick, ref } from 'vue'

const rows = ref([{ id: 1, text: '' }])
const listEl = ref(null)
const lastInput = ref(null)
const immediate = ref('等待追加')
const afterTick = ref('等待追加')
let nextId = 2

function setLastInput(el, index) {
  if (el && index === rows.value.length - 1) {
    lastInput.value = el
  }
}

async function addRow() {
  // TODO：
  // 1. 向 rows 追加一行（id 用 nextId++）
  // 2. 立刻读取 listEl.value?.children.length，写入 immediate
  // 3. await nextTick()
  // 4. 再次读取 children.length，写入 afterTick
  // 5. 让 lastInput.value?.focus() 聚焦到最后一行
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1.5 · nextTick</p>
      <h1>等 DOM 更新后再读取</h1>
      <p class="hint">
        修改响应式数据不会同步改 DOM；<code>await nextTick()</code> 能等到本次更新渲染完成。
      </p>
      <p class="value">
        立刻读取：<strong>{{ immediate }}</strong> 行；nextTick 后：<strong>{{ afterTick }}</strong> 行
      </p>
      <div ref="listEl">
        <div v-for="(row, index) in rows" :key="row.id" class="row">
          <input
            :ref="(el) => setLastInput(el, index)"
            v-model="row.text"
            :placeholder="'第 ' + (index + 1) + ' 行'"
          />
        </div>
      </div>
      <div class="row">
        <button type="button" @click="addRow">追加一行并聚焦</button>
      </div>
      <p class="small">点两次，观察两个读数为什么总差 1。</p>
    </section>
  </main>
</template>
