export default {
  data() {
    return {
      loading: false,
      source: 'mixin',
      logs: [],
    }
  },
  created() {
    // TODO 1：向 this.logs 追加 'mixin created'
  },
  methods: {
    reset() {
      this.logs.push('mixin reset')
      this.loading = false
    },
  },
  watch: {
    loading(value) {
      this.logs.push(`mixin watch: ${value}`)
    },
  },
}
