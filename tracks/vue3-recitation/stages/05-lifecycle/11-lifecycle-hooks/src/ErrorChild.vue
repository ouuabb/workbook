<script setup>
function throwError() {
  throw new Error('子组件示例错误')
}
</script>

<template>
  <button type="button" @click="throwError">子组件抛错</button>
</template>
