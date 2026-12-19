<script>
export default {
  name: 'MyInput',
  props: {
    value: { type: String, default: '' }
  },
  data() {
    return {
      draft: ''
    }
  },
  watch: {
    value: {
      immediate: true,
      handler(value) {
        this.draft = value
      }
    }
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
      this.draft = event.target.value
      this.$emit('input', this.draft)
    }
  }
}
</script>

<template>
  <input ref="input" :value="draft" @input="onInput" />
</template>
