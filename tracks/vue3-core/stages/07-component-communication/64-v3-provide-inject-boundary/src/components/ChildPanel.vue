<script setup>
import GrandPanel from './GrandPanel.vue'
</script>

<template>
  <div class="box">
    <p class="small">ChildPanel（中间层，不读取主题）</p>
    <GrandPanel />
  </div>
</template>
