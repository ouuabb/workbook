<script>
import { bus } from './bus.js'

export default {
  name: 'ToastHost',
  data() {
    return {
      toasts: []
    }
  },
  created() {
    // TODO：订阅 toast 事件：this.onToast。
    // 注意保存 this.onToast 的引用，保证 beforeDestroy 能取消同一个订阅。
  },
  beforeDestroy() {
    // TODO：用同一个处理函数取消订阅。
  },
  methods: {
    onToast(payload) {
      this.toasts.unshift({
        id: payload.at,
        message: payload.message,
        type: payload.type
      })
    }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <h2>ToastHost</h2>
    <p v-if="!toasts.length" class="hint">暂无通知</p>
    <ul>
      <li v-for="toast in toasts.slice(0, 6)" :key="toast.id">
        [{{ toast.type }}] {{ toast.message }}
      </li>
    </ul>
  </div>
</template>
