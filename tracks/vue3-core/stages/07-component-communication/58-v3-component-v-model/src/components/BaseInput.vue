<script setup>
// TODO：声明 modelValue（String，默认 ''）和 update:modelValue 事件
const props = defineProps({})
const emit = defineEmits([])

function onInput(event) {
  // TODO：emit('update:modelValue', event.target.value)
}
</script>

<template>
  <div class="row">
    <!-- TODO：绑定 :value="props.modelValue"，监听 @input="onInput" -->
    <input placeholder="请输入内容" />
  </div>
</template>
