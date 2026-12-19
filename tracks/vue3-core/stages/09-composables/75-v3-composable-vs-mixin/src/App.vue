<script setup>
import { ref } from 'vue'
import { useNotice } from './useNotice.js'

// TODO：同一组件里调用两次 useNotice，两个返回值都有 push
// 1. 用重命名解构分别拿到 notifySave 与 notifyCopy
// 2. 保存按钮调用 notifySave('已保存')，复制按钮调用 notifyCopy('已复制')
// 3. 把最近一次操作写进 lastAction
const { messages } = useNotice()
const lastAction = ref('待实现')

function save() {}
function copy() {}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-9.1.4 · hooks 与 mixin</p>
      <h1>hooks 与 mixin 的区别</h1>
      <p class="hint">
        两个按钮共用同一个 hook 的队列；用重命名解构避免两个 push 命名冲突。
      </p>
      <p class="value">最近操作：<strong>{{ lastAction }}</strong></p>
      <div class="row">
        <button type="button" @click="save">保存</button>
        <button type="button" @click="copy">复制</button>
      </div>
      <p v-if="messages.length" class="value">
        队列：{{ messages.map((item) => item.text).join(' / ') }}
      </p>
      <p v-else class="hint">队列为空，点击按钮推入提示</p>
    </section>
  </main>
</template>

<style scoped>
.row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}
</style>
