<script>
export default {
  name: 'MyButton',
  props: {
    label: { type: String, default: '按钮' }
  },
  methods: {
    handleClick() {
      this.$emit('action')
    }
  }
}
</script>

<template>
  <button @click="handleClick">{{ label }}</button>
</template>
