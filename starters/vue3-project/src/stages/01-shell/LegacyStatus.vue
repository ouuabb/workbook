<template>
  <span class="legacy">Options setup 返回值：v{{ version }} · {{ label }}</span>
</template>

<script>
import { ref } from 'vue'

// 这是一个刻意保留的旧写法示例。
// 项目主体使用 <script setup>，这里用来观察二者可以并存。
export default {
  data() {
    return {
      label: 'data 仍然可用'
    }
  },
  setup() {
    const version = ref(3)
    return {
      version
    }
  }
}
</script>
