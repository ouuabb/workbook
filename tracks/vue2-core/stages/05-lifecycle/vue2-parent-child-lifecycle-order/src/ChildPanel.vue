<script>
export default {
  name: 'ChildPanel',
  props: {
    text: { type: String, default: '' }
  },
  created() {
    this.log('child created')
  },
  mounted() {
    this.log('child mounted')
  },
  methods: {
    log(message) {
      this.$emit('log', message)
    }
    // TODO：补充 beforeMount、beforeUpdate、updated、beforeDestroy、destroyed，
    // 每个钩子里调用 this.log('child 钩子名')。
  }
}
</script>

<template>
  <p class="value">{{ text }}</p>
</template>
