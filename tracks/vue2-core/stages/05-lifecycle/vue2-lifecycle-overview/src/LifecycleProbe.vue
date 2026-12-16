<script>
export default {
  name: 'LifecycleProbe',
  props: {
    label: { type: String, default: '' }
  },
  created() {
    this.log('created')
  },
  methods: {
    log(name) {
      this.$emit('log', name + ' · label=' + this.label)
    }
    // TODO：补充 beforeCreate、beforeMount、mounted、beforeUpdate、updated、beforeDestroy、destroyed。
    // 每个钩子里调用 this.log('钩子名')。
  }
}
</script>

<template>
  <p class="value">{{ label }}</p>
</template>
