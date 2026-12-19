<script setup>
import { ref } from 'vue'

const draft = ref({ title: '草稿', tags: [] })

// TODO：完成三个函数
function rename() {
  // TODO：把 draft.value.title 改成 '已发布'
}

function addTag() {
  // TODO：向 draft.value.tags 推入 'vue'
}

function replaceDraft() {
  // TODO：把 draft.value 整体替换成 { title: '新草稿', tags: [] }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.4 · ref 装对象</p>
      <h1>ref 放对象时内部发生什么</h1>
      <p class="hint">
        深层修改走 <code>.value</code> 内部属性，整体替换直接覆盖 <code>.value</code>。
      </p>
      <p class="value">
        标题：<strong>{{ draft.title }}</strong>，标签：<strong>{{ draft.tags.length }}</strong>
      </p>
      <button type="button" @click="rename">改标题</button>
      <button type="button" @click="addTag">加标签</button>
      <button type="button" @click="replaceDraft">整体替换</button>
    </section>
  </main>
</template>
