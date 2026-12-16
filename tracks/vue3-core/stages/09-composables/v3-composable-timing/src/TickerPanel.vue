<script setup>
import { onMounted } from 'vue'
import { useTicker } from './useTicker.js'

// TODO：useTicker 内部注册了 onUnmounted，必须在 setup 顶层同步调用。
// 现在它被放进 onMounted，隐藏面板后清理不会执行，控制台还会出现警告。
// 1. 把 useTicker() 移到 <script setup> 顶层
// 2. 直接解构出 ticks，让模板自动解包
let ticks = null

onMounted(() => {
  ticks = useTicker().ticks
})
</script>

<template>
  <p class="value">ticks：<strong>{{ ticks ?? '待实现' }}</strong></p>
</template>
