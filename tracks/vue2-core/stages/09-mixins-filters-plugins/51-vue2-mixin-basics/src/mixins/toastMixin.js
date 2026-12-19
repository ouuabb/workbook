export default {
  data() {
    return {
      toastMessage: '',
      toastType: 'info',
    }
  },
  methods: {
    notify(message, type = 'info') {
      // TODO 1：写入 toastMessage / toastType，并 this.$emit('toast', { message, type })
    },
    clearToast() {
      // TODO 2：把 toastMessage 清空为 ''
    },
  },
  beforeDestroy() {
    this.clearToast()
  },
}
