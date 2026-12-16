<script>
export default {
  name: 'MyInput',
  props: {
    value: { type: String, default: '' }
  },
  methods: {
    onInput(event) {
      // TODO：把 event.target.value 通过 input 事件回传给父组件。
    }
  }
}
</script>

<template>
  <input :value="value" placeholder="请输入" @input="onInput" />
</template>
