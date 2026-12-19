<script setup>
// TODO：声明 first、last 两个 String prop，以及 update:first、update:last 两个事件
const props = defineProps({})
const emit = defineEmits([])
</script>

<template>
  <div class="box">
    <div class="row">
      <!-- TODO：绑定 first、监听 input 并 emit update:first -->
      <input placeholder="名" />
      <!-- TODO：绑定 last、监听 input 并 emit update:last -->
      <input placeholder="姓" />
    </div>
  </div>
</template>
