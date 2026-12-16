<script setup>
import { computed, useAttrs } from 'vue'

const attrs = useAttrs()

// TODO：改成 computed(() => attrs.size) 观察它不随 size 更新
const staleSize = computed(() => '待实现')
</script>

<template>
  <div class="box">
    <p class="small">computed 读取：{{ staleSize }}</p>
    <p class="small">模板直接读取 attrs.size：{{ attrs.size ?? '（父组件未传）' }}</p>
  </div>
</template>
