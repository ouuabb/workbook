<script>
export default {
  name: 'MyInput',
  props: {
    value: { type: String, default: '' }
  },
  methods: {
    focus() {
      this.$refs.input.focus()
    },
    select() {
      this.$refs.input.focus()
      this.$refs.input.select()
    },
    onInput(event) {
      this.$emit('input', event.target.value)
    }
    // TODO：补充语义化的 clear() 方法，通过 this.$emit('input', '') 清空。
  }
}
</script>

<template>
  <input ref="input" :value="value" @input="onInput" />
</template>
