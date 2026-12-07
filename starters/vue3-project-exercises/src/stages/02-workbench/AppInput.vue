<script setup>
/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：基础输入组件：v-model、$attrs 透传、模板 ref 暴露 focus。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import { computed, ref } from 'vue'

defineOptions({ inheritAttrs: false })

const props = defineProps({
  modelValue: {
    type: [String, Number],
    default: '',
  },
})

const emit = defineEmits(['update:modelValue'])
const input = ref(null)

const value = computed({
  get: () => props.modelValue,
  set: (next) => emit('update:modelValue', next),
})

// 父组件可以通过模板 ref 拿到这个组件，再调用 focus。
// defineExpose 是 <script setup> 组件暴露方法的显式边界。
defineExpose({
  focus() {
    input.value?.focus()
  },
})
</script>

<template>
  <!-- v-bind="$attrs" 把 placeholder、aria-label、type 等原样透传给 input。 -->
  <input ref="input" v-bind="$attrs" v-model="value" class="input" />
</template>
