<script setup>
const props = defineProps({
  value: { type: Number, default: 0 },
})

// TODO：用 defineEmits 声明 change 事件
const emit = defineEmits([])

function increase() {
  // TODO：emit('change', props.value + 1)
}
</script>

<template>
  <div class="box">
    <p class="value">子组件 value：<strong>{{ props.value }}</strong></p>
    <button type="button" @click="increase">通知父组件 +1</button>
  </div>
</template>
