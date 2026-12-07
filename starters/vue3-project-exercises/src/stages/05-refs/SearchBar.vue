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
import { ref } from 'vue'

/**
 * 阶段 5 / 工作流：输入框 ↔ 父组件 ↔ 真实 DOM
 *
 * 你要完成：
 * 1. 用 computed 把 modelValue / update:modelValue 桥接成可写的 keyword。
 * 2. 给 input 绑定模板 ref，挂载后才能拿到真实 DOM。
 * 3. 实现 focus()，并 defineExpose，让父组件通过组件 ref 调用。
 *
 * 验收：输入框能改变父组件的搜索条件；点击“聚焦搜索”光标进入输入框。
 * 当前 keyword 是本地占位，所以搜索还不会传到父组件。
 */
const props = defineProps({
  modelValue: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

// TODO：改成 computed 的 get/set，把 v-model 接到父组件。
const keyword = ref('')

// TODO：绑定模板 ref，并在 focus 里调用真实 input 的 focus。
const inputEl = ref(null)

function focus() {
  // TODO
}

// TODO：完成后再暴露 focus。
defineExpose({
  focus
})
</script>
