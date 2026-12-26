<script>
export const macroCardKind = 'recite'
</script>

<script setup>
import { ref } from 'vue'

// TODO 1：用 defineOptions 声明组件名为 ReciteMacroCard，页面通过 $options.name（未设置时回退 $options.__name）显示该组件名
// TODO 2：用 defineProps 声明 title（String，必填），并把下面的 props 占位替换成 defineProps 的返回值
// TODO 3：用 defineEmits 声明 change 事件，并替换下面的占位 emit
// TODO 4：用 defineModel({ default: '默认模型' }) 声明默认 v-model，并替换下面的占位 model
// TODO 5：用 defineModel('step', { type: Number, default: 1 }) 声明具名 v-model，并替换占位 step
// TODO 6：用 defineExpose 暴露 reset

const props = { title: '待实现' }
const emit = () => {}
const model = ref('待实现')
const step = ref(0)
const count = ref(0)

function bump() {
  count.value += 1
  emit('change', count.value)
}

function reset() {
  count.value = 0
}
</script>

<template>
  <div class="counter">
    <p class="value"><strong>{{ props.title }}</strong></p>
    <p class="value">组件名：<strong>{{ $options.name || $options.__name }}</strong></p>
    <p class="value">子组件 count：{{ count }}</p>
    <div class="row">
      <label>
        默认 v-model
        <input v-model="model" />
      </label>
      <label>
        具名 step
        <input type="number" v-model.number="step" />
      </label>
    </div>
    <button type="button" @click="bump">count +1 并触发 change</button>
  </div>
</template>
