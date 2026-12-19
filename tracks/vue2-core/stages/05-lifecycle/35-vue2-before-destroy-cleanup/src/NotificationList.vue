<script>
export default {
  name: 'NotificationList',
  data() {
    return {
      toasts: [
        { id: 1, text: '保存成功' },
        { id: 2, text: '同步完成' }
      ]
    }
  },
  created() {
    // TODO：启动定时器并注册键盘监听。
    // 定时器每秒 this.$emit('tick', Date.now())。
    // 键盘监听：按 Escape 时清空 this.toasts。
  },
  beforeDestroy() {
    // TODO：清除定时器，并移除键盘监听（使用同一个处理函数引用）。
  },
  methods: {
    removeToast(id) {
      this.toasts = this.toasts.filter((toast) => toast.id !== id)
    }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <p class="hint">按 Esc 清空全部通知。</p>
    <ul>
      <li v-for="toast in toasts" :key="toast.id">
        {{ toast.text }}
        <button style="margin-left: 8px" @click="removeToast(toast.id)">关闭</button>
      </li>
    </ul>
    <p v-if="!toasts.length" class="hint">暂无通知</p>
  </div>
</template>
