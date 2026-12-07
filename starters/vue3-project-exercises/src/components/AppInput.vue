<script setup>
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
