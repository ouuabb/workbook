<template>
  <input
    v-bind="$attrs"
    class="field-input"
    :value="modelValue"
    @input="onInput"
  />
</template>

<script setup>
/**
 * 阶段 8 / 工作流：v-model 与 $attrs 透传
 *
 * 你要完成：
 * 1. 保留 inheritAttrs: false，把没有声明成 props 的属性显式绑到内部 input。
 * 2. 在 input 事件里 emit('update:modelValue', event.target.value)。
 *
 * 验收：在 TaskComposer 里输入标题，父组件的 title 立即变化；
 * placeholder、aria-label 等属性仍然落在真实 input 上。
 */
defineOptions({
  inheritAttrs: false
})

defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

function onInput(event) {
  // TODO：emit update:modelValue。
}
</script>
