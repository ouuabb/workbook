<script>
export default {
  name: 'AppButton',
  props: {
    disabled: { type: Boolean, default: false },
    loading: { type: Boolean, default: false }
  },
  methods: {
    handleClick() {
      // TODO：分别触发 action 和 click 两个自定义事件。
      // action 的载荷：{ at: Date.now() }
    }
  }
}
</script>

<template>
  <button :disabled="disabled || loading" @click="handleClick">
    {{ loading ? '处理中…' : '提交' }}
  </button>
</template>
