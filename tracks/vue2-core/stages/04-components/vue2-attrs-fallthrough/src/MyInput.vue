<script>
export default {
  name: 'MyInput',
  inheritAttrs: false,
  methods: {
    onInput(event) {
      this.$emit('input', event.target.value)
    }
  }
}
</script>

<template>
  <div class="row">
    <!-- TODO：给内部 input 绑定 $attrs 和 $listeners，让父组件的属性和监听器落到这里。 -->
    <input class="inner" @input="onInput" />
  </div>
</template>
