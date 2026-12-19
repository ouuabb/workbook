<script setup>
import { ref } from 'vue'

const count = ref(0)
function add() {
  // TODO：让 count 加一
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.1 · 模板语法</p>
      <h1>模板语法：插值、v-bind 与 v-on</h1>
      <!-- TODO：给下面这个 p 绑定 :class 与 :style，并在插值中显示 count 与 count * 2 -->
      <p>计数：待实现</p>
      <button type="button" @click="add">加一</button>
      <!-- TODO：用 @click.prevent 阻止链接跳转并把 count 重置为 0 -->
      <a href="#">重置链接</a>
    </section>
  </main>
</template>
