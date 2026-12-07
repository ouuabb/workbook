<script setup>
/**
 * TODO 阶段 06：补完可复用输入框。
 *
 * 需要完成：
 * - v-model：props.modelValue 进，update:modelValue 出。
 * - $attrs：关闭自动继承，把外部属性绑定到 input。
 * - defineExpose：让父组件调用 focus()。
 */
import { ref } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])
const inputRef = ref(null)

function onInput(event) {
  // TODO：把 event.target.value 发出去。
  void event
  void emit
}

function focus() {
  inputRef.value?.focus()
}

// TODO：用 defineExpose 暴露 focus。
</script>

<template>
  <label class="field">
    <span v-if="label" class="field__label">{{ label }}</span>
    <input
      ref="inputRef"
      class="field__input"
      :value="props.modelValue"
      @input="onInput"
    />
    <span v-if="hint" class="field__hint">{{ hint }}</span>
  </label>
</template>
