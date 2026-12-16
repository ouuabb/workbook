<script setup>
const props = defineProps({
  count: { type: Number, default: 0 },
})
const emit = defineEmits(['increment'])

function increment() {
  // TODO：emit('increment') 通知父组件
}

function tryWrite() {
  // TODO：故意写 props.count = 1，观察只读警告
}
</script>

<template>
  <div class="box">
    <p class="value">子组件读取：<strong>{{ props.count }}</strong></p>
    <div class="row">
      <button type="button" @click="increment">正常 +1</button>
      <button type="button" @click="tryWrite">非法写入 props</button>
    </div>
    <p class="small">点“非法写入”后打开控制台，看看 Vue 给出的警告。</p>
  </div>
</template>
