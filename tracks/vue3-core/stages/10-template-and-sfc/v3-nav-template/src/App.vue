<script setup>
import { ref } from 'vue'

const count = ref(0)
function add() {
  count.value += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.1 · 模板语法</p>
      <h1>模板语法：插值、v-bind 与 v-on</h1>
      <p :class="{ even: count % 2 === 0 }" :style="{ color: count % 2 === 0 ? 'green' : 'orange' }">
        计数：{{ count }}，两倍：{{ count * 2 }}
      </p>
      <button type="button" @click="add">加一</button>
      <a href="#" @click.prevent="count = 0">重置链接</a>
    </section>
  </main>
</template>
