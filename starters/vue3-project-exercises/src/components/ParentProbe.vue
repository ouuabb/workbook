<script>
/**
 * $parent 演示组件。
 *
 * 这是 Options API，因为 $parent 是组件实例属性。
 * 父页面通过 defineExpose 暴露 pageTitle。
 * 注意：$parent 依赖组件层级，实际项目优先用 props 或 provide/inject。
 */
export default {
  name: 'ParentProbe',
  data() {
    return {
      parentTitle: '',
    }
  },
  mounted() {
    this.parentTitle = this.$parent?.pageTitle || '父组件未暴露标题'
  },
}
</script>

<template>
  <p class="muted small">$parent 读到：{{ parentTitle }}</p>
</template>
