<script setup>
import { ref } from 'vue'
import WrapButton from './components/WrapButton.vue'

const clickCount = ref(0)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.3.5 · inheritAttrs</p>
      <h1>把属性转发到内部按钮</h1>
      <p class="hint">
        关闭自动透传后，<code>$attrs</code> 不会自己落到根元素；需要手动绑到真正想接收属性的元素。
      </p>
      <WrapButton type="button" aria-label="转发测试按钮" @click="clickCount++" />
      <p class="value">点击次数：<strong>{{ clickCount }}</strong></p>
      <p class="small">打开 Elements 面板，确认 aria-label 和 click 监听只在 button 上。</p>
    </section>
  </main>
</template>
