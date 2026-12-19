<script setup>
import { ref } from 'vue'
import FormPanel from './components/FormPanel.vue'

const status = ref('还没有提交')
const submittedEmail = ref('（无）')

function onSubmit(payload) {
  submittedEmail.value = payload.email
  status.value = '已提交'
}

function onCancel() {
  status.value = '已取消'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.2.2 · defineEmits</p>
      <h1>声明事件并校验载荷</h1>
      <p class="hint">
        对象写法把每个事件映射到校验函数；返回 false 只会在开发环境警告，不会阻止事件。
      </p>
      <FormPanel @submit="onSubmit" @cancel="onCancel" />
      <p class="value">父组件状态：<strong>{{ status }}</strong></p>
      <p class="small">提交的邮箱：{{ submittedEmail }}</p>
    </section>
  </main>
</template>
