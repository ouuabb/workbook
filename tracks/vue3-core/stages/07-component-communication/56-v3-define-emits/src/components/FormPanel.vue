<script setup>
import { ref } from 'vue'

const email = ref('dev@example.com')

// TODO：改成对象写法：
// submit: (payload) => typeof payload.email === 'string' && payload.email.trim() !== ''
// cancel: null
const emit = defineEmits([])

function submit() {
  emit('submit', { email: email.value })
}

function submitInvalid() {
  emit('submit', { email: '' })
}

function cancel() {
  emit('cancel')
}
</script>

<template>
  <div class="box">
    <div class="row">
      <input v-model="email" placeholder="输入邮箱" />
    </div>
    <div class="row">
      <button type="button" @click="submit">提交</button>
      <button type="button" @click="submitInvalid">提交非法 email</button>
      <button type="button" @click="cancel">取消</button>
    </div>
    <p class="small">点击“提交非法 email”后查看控制台的校验警告。</p>
  </div>
</template>
