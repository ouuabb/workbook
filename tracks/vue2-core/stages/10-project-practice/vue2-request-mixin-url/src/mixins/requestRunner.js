export default {
  data() {
    return {
      sending: false,
      lastResult: null,
      lastError: '',
    }
  },
  created() {
    this.activeController = null
  },
  beforeDestroy() {
    this.cancelRequest()
  },
  methods: {
    resolveVariables(text, variables) {
      // TODO 1：把 {{name}} 替换为 variables[name]，仅替换一层，未命中的占位符原样保留
      return String(text)
    },
    buildUrl(baseUrl, path, query) {
      // TODO 2：拼接并归一化 baseUrl + path，替换 this.variables 占位符，
      // 过滤空值 query 项，用 encodeURIComponent 编码后用 ? 或 & 追加
      return ''
    },
    cancelRequest() {
      if (this.activeController) {
        this.activeController.abort()
        this.activeController = null
      }
      this.sending = false
    },
  },
}
