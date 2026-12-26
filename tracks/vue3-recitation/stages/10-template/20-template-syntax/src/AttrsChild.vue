<script setup>
import { useAttrs } from 'vue'

const emit = defineEmits(['ping'])
const attrs = useAttrs()

function sendPing() {
  emit('ping')
}
</script>

<template>
  <div class="panel-card">
    <p class="value">子组件收到的 $attrs 键：<strong>{{ Object.keys(attrs).join(', ') || '（空）' }}</strong></p>
    <p class="hint">data-extra 与未声明的 onUnknown 会出现在这里；已声明的 ping 监听不会出现。</p>
    <button type="button" @click="sendPing">触发 ping</button>
  </div>
</template>
