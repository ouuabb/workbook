<script setup>
// TODO：用 inject 取 theme 与 toggleTheme，并在模板中读取
</script>

<template>
  <div class="panel">
    <p class="value">当前主题：{{ theme ?? '待实现' }}</p>
    <button type="button" @click="toggleTheme?.()">切换主题</button>
  </div>
</template>
