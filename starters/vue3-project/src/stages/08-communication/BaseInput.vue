<template>
  <input
    v-bind="$attrs"
    class="field-input"
    :value="modelValue"
    @input="onInput"
  />
</template>

<script setup>
// 把 $attrs 显式绑定到内部 input：
// placeholder、type、class 等没有声明成 props 的属性会自动透传。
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
  emit('update:modelValue', event.target.value)
}
</script>
