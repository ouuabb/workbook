<script setup>
import { nextTick, ref } from 'vue'

const rows = ref(['初始行 1', '初始行 2', '初始行 3'])
const listEl = ref(null)
const heightText = ref('尚未读取布局')

async function grow() {
  // TODO：
  // 1. 向 rows 追加一行
  // 2. await nextTick()
  // 3. 读取 listEl.value.scrollHeight 并显示到 heightText
  // 4. 把 listEl.value.scrollTop 设为 scrollHeight，滚到最新一行
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1.2 · 模板 ref 获取 DOM</p>
      <h1>用 ref 读取真实 DOM</h1>
      <p class="hint">
        数据变化不会立刻更新 DOM；等 <code>nextTick()</code> 之后，才能读到新节点带来的布局读数。
      </p>
      <p class="value">scrollHeight：<strong>{{ heightText }}</strong></p>
      <button type="button" @click="grow">追加一行并滚到底部</button>
      <div ref="listEl" class="list">
        <p v-for="row in rows" :key="row" class="small">{{ row }}</p>
      </div>
      <p class="small">列表最多显示 3 行左右，追加后应自动滚到最新内容。</p>
    </section>
  </main>
</template>
