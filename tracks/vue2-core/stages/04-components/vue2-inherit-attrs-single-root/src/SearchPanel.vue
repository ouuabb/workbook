<script>
export default {
  name: 'SearchPanel',
  inheritAttrs: false,
  props: {
    value: { type: String, default: '' }
  },
  methods: {
    onInput(event) {
      this.$emit('input', event.target.value)
    }
  }
}
</script>

<template>
  <!-- TODO：保持这个 div 为唯一根节点；若要验证多根限制，只能在实验后撤销。 -->
  <div class="search-wrap">
    <!-- TODO：给内部 input 绑定 $attrs，让 id、class、placeholder、aria-label 等落到 input 上。 -->
    <input :value="value" @input="onInput" />
  </div>
</template>
