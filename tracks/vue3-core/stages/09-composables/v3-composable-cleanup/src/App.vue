<script setup>
import { ref } from 'vue'
import NoticeBoard from './NoticeBoard.vue'

const show = ref(true)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-9.1.3 · 清理责任</p>
      <h1>hooks 的清理责任</h1>
      <p class="hint">
        发一条提示后等 3 秒，它会自动消失；隐藏面板时，hook 自己清理所有定时器。
      </p>
      <NoticeBoard v-if="show" />
      <button type="button" @click="show = !show">
        {{ show ? '隐藏面板' : '显示面板' }}
      </button>
    </section>
  </main>
</template>
