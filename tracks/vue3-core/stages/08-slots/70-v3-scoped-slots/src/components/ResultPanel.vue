<script setup>
import { ref } from 'vue'

const duration = ref(120)
const size = ref(48)

function recompute() {
  duration.value = Math.floor(Math.random() * 400) + 50
  size.value = Math.floor(Math.random() * 200) + 10
}
</script>

<template>
  <div class="box">
    <p class="small">ResultPanel（子组件）</p>
    <!-- TODO：把占位文案替换为作用域插槽：
         <slot name="meta" :duration="duration" :size="size" /> -->
    <p class="small">meta 占位：耗时 {{ duration }} ms / 大小 {{ size }} KB</p>
    <div class="row">
      <button type="button" @click="recompute">重新计算</button>
    </div>
  </div>
</template>
