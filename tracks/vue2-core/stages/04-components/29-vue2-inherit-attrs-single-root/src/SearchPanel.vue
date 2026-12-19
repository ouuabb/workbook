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
    <!-- TODO：给内部 input 绑定 $attrs，让 id、data-testid、placeholder、aria-label 等普通属性落到 input 上（class/style 始终合并到根元素，不在 $attrs 中）。 -->
    <input :value="value" @input="onInput" />
  </div>
</template>
