<script setup>
import { ref } from 'vue'

const draftName = ref('')

// TODO：完成两个函数，读写都通过 draftName.value
function rename() {
  // TODO：把 draftName.value 改成 '新名称'
}

function clear() {
  // TODO：把 draftName.value 清空
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.2 · ref 的 .value 规则</p>
      <h1>ref 的 .value 规则</h1>
      <p class="hint">
        在脚本里，读、写、清空都要经过 <code>.value</code>。
      </p>
      <p class="value">draftName：<strong>{{ draftName || '（空）' }}</strong></p>
      <button type="button" @click="rename">改成“新名称”</button>
      <button type="button" @click="clear">清空</button>
    </section>
  </main>
</template>
