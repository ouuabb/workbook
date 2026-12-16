<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <section>
    <h2>长页面</h2>
    <RouterLink to="/long#part-2">跳到第 2 部分</RouterLink>
    <div class="spacer"></div>
    <h3 id="part-1">第 1 部分</h3>
    <div class="spacer"></div>
    <h3 id="part-2">第 2 部分</h3>
    <div class="spacer"></div>
    <h3 id="part-3">第 3 部分</h3>
    <div class="spacer"></div>
  </section>
</template>
