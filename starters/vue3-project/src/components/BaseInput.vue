<script setup>
/**
 * 基础输入框。
 *
 * 知识点：
 * - v-model：props.modelValue 进，update:modelValue 出。
 * - $attrs：没有声明为 props 的属性，透传给 input。
 * - defineExpose：父组件通过模板 ref 调用 focus()。
 */
import { ref, useAttrs } from 'vue'

defineOptions({
  // 关闭自动继承，避免 class 落在外层 label 上。
  inheritAttrs: false,
})

const props = defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: '' },
  hint: { type: String, default: '' },
})

const emit = defineEmits(['update:modelValue'])
const attrs = useAttrs()
const inputRef = ref(null)

function onInput(event) {
  emit('update:modelValue', event.target.value)
}

function focus() {
  inputRef.value?.focus()
}

// 只有显式 expose 的方法，父组件 ref 才能访问。
defineExpose({ focus })
</script>

<template>
  <label class="field">
    <span v-if="label" class="field__label">{{ label }}</span>
    <input
      ref="inputRef"
      class="field__input"
      :value="props.modelValue"
      v-bind="attrs"
      @input="onInput"
    />
    <span v-if="hint" class="field__hint">{{ hint }}</span>
  </label>
</template>
