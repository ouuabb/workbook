<script setup>
import { ref } from 'vue'

const draft = ref('hello')

// TODO 1：用 defineEmits 对象声明 save（校验函数要求 payload 是非空字符串）和 cancel（写 null）
// 校验函数返回 false 只会在开发环境警告，事件仍会发出
const emit = defineEmits({})

// TODO 2：实现 submit 调用 emit('save', draft.value)，实现 cancelEdit 调用 emit('cancel')
function submit() {
  // 待实现
}

function cancelEdit() {
  // 待实现
}

// TODO 3：从 vue 导入 useAttrs，并用 const attrs = useAttrs() 替换下面的占位对象
// 之后在模板中观察未声明的 @ping 和普通属性 data-from-parent 都进入 attrs
const attrs = {}
</script>

<template>
  <div class="counter">
    <p class="value">
      <label for="draft-input">草稿：</label><input id="draft-input" v-model="draft" />
    </p>
    <div class="row">
      <button type="button" @click="submit">保存</button>
      <button type="button" @click="cancelEdit">取消</button>
    </div>
    <p class="value">data-from-parent：<strong>{{ attrs['data-from-parent'] }}</strong></p>
    <p class="value">onPing：<strong>{{ typeof attrs.onPing === 'function' ? '已收集' : '未收集' }}</strong></p>
  </div>
</template>
