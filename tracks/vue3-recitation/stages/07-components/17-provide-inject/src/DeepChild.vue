<script setup>
import { inject, ref } from 'vue'

// TODO 3：用 inject 读取 theme、site、source，并用 inject('missing', '默认值') 给默认值
const theme = { color: '待实现' }
const site = { name: '待实现' }
const source = '待实现'
const missing = '待实现'

const writeResult = ref('尚未尝试写入')

// TODO 4：实现 changeColor，把 theme.color 改成“紫色”
function changeColor() {
  theme.color = '待实现'
}

// 观察 readonly：尝试写入后代注入的 site.name，并记录结果
function tryWriteSite() {
  site.name = '后代试图篡改'
  writeResult.value = site.name === '后代试图篡改'
    ? '写入成功'
    : `写入被拒绝，站点名仍为「${site.name}」`
}
</script>

<template>
  <div class="counter">
    <p class="value">theme：<strong>{{ theme.color }}</strong></p>
    <p class="value">site：<strong>{{ site.name }}</strong></p>
    <p class="value">source：<strong>{{ source }}</strong></p>
    <p class="value">missing：<strong>{{ missing }}</strong></p>
    <p class="value">readonly 写入结果：<strong>{{ writeResult }}</strong></p>
    <div class="row">
      <button type="button" @click="changeColor">改成紫色</button>
      <button type="button" @click="tryWriteSite">尝试写 site.name</button>
    </div>
  </div>
</template>
