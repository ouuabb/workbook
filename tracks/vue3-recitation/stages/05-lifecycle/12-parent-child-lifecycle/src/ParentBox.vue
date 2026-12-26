<script setup>
import {
  onBeforeMount,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUnmounted,
  onUpdated,
  ref,
} from 'vue'
import OrderChild from './OrderChild.vue'

const emit = defineEmits(['log'])
const count = ref(0)

// TODO 4-1：注册父组件 onBeforeMount 和 onMounted，分别 emit('log', '父 beforeMount') 和 emit('log', '父 mounted')
// TODO 4-2：注册父组件 onBeforeUpdate 和 onUpdated，分别 emit('log', '父 beforeUpdate') 和 emit('log', '父 updated')
// TODO 4-3：注册父组件 onBeforeUnmount 和 onUnmounted，分别 emit('log', '父 beforeUnmount') 和 emit('log', '父 unmounted')

function forwardLog(message) {
  emit('log', message)
}
</script>

<template>
  <div class="counter">
    <p class="value">父组件 count：<strong>{{ count }}</strong></p>
    <div class="row">
      <button type="button" @click="count += 1">父 count +1</button>
    </div>
    <OrderChild :count="count" @log="forwardLog" />
  </div>
</template>
