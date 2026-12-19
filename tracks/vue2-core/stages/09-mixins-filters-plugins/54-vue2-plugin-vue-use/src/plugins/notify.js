export default {
  install(Vue, options = {}) {
    const prefix = options.prefix || '[app]'
    // TODO 2：在 Vue.prototype 上挂载 $notify(message)，把 `${prefix} ${message}` 推入 this.messages
    // TODO 3：用 Vue.directive('focus', { inserted(el) { el.focus() } }) 注册全局 focus 指令
  },
}
