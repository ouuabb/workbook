<template>
  <div class="board-toolbar">
    <input
      ref="inputEl"
      v-model="keyword"
      class="search-input"
      type="search"
      placeholder="搜索标题或分类"
      aria-label="搜索任务"
    />
    <button class="button button-ghost" type="button" @click="focus">
      聚焦搜索
    </button>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

// v-model 的展开形式：value 进来，input 事件出去。
const keyword = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

// 模板 ref：只有挂载后才能拿到真实 input。
const inputEl = ref(null)

function focus() {
  inputEl.value?.focus()
}

// 父组件可以通过组件 ref 调用 focus。
defineExpose({
  focus
})
</script>
