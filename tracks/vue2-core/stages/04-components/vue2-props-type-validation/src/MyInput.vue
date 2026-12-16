<script>
export default {
  name: 'MyInput',
  // TODO：用对象形式声明 label、value、count 三个 props。
  // label -> String，默认“用户名”
  // value -> String，默认空串
  // count -> Number，默认 0，validator 判断 v % 2 === 0
  props: {},
  methods: {
    onInput(event) {
      // TODO：把输入值通过 input 事件交回父组件。
      // 提示：this.$emit('input', event.target.value)
    }
  }
}
</script>

<template>
  <div class="row">
    <label>{{ label }}：<input :value="value" @input="onInput" /></label>
    <span class="hint">count = {{ count }}</span>
    <slot />
  </div>
</template>
