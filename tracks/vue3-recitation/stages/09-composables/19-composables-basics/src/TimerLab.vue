<script setup>
import { onUnmounted } from 'vue'
import { useTimer } from './useTimer'

const props = defineProps({ onLog: Function })
const { seconds, running, start, stop } = useTimer()

onUnmounted(() => {
  props.onLog?.('计时器面板卸载：running=' + running.value + '，seconds=' + seconds.value)
})
</script>

<template>
  <div class="panel-card">
    <p class="value">
      seconds：<strong>{{ seconds }}</strong>；运行中：<strong>{{ running ? '是' : '否' }}</strong>
    </p>
    <div class="row">
      <button type="button" @click="start">开始计时</button>
      <button type="button" @click="start">再次调用 start</button>
      <button type="button" @click="stop">停止计时</button>
    </div>
  </div>
</template>
