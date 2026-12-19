# 验收单：vue2-plugin-vue-use

- 练习：`vue2-core/stages/09-mixins-filters-plugins/54-vue2-plugin-vue-use`
- 知识卡：VUE2-9.4 插件与 Vue.use
- 验收版本：1

## 必过项

- [B1] 页面加载后“插件状态”显示“已安装”，输入框自动获得焦点（页面没有手动聚焦操作）。
- [B2] 点击“发送通知”后页面列表出现一条 `[vue2-practice] 通知已发送`；再点击会追加第二条。
- [B3] “发送通知”按钮在插件安装后可用（不处于禁用状态）。
- [C1] 只在 `src/plugins/notify.js` 的 `install` TODO 与 `src/main.js` 的 TODO 处补全：`install` 读取 `options.prefix`（默认 `'[app]'`），在 `Vue.prototype` 挂载 `$notify(message)`（把 `` `${prefix} ${message}` `` 推入调用实例的 `this.messages`），并用 `Vue.directive('focus', { inserted(el) { el.focus() } })` 注册全局指令；`main.js` 引入插件并在 `new Vue` 之前调用 `Vue.use(notify, { prefix: '[vue2-practice]' })`；不改 `App.vue`。

## 理解题

- [U1] 这个插件通过 `Vue.prototype` 和 `Vue.directive` 注册了哪些全局能力？插件还可以注册什么？
  - 关键点：`Vue.prototype.$notify` 是所有实例可用的全局方法；`Vue.directive('focus', ...)` 是全局自定义指令；插件还可以注册全局组件、全局过滤器、全局 mixin 或注入其他全局配置/服务。
- [U2] 如果对同一个插件重复调用 `Vue.use(notify, ...)` 会怎样？
  - 关键点：`Vue.use` 内部维护已安装插件记录；同一插件对象重复调用只安装一次（幂等），不会重复执行 `install` 或重复注册指令。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 输入框的文字内容和其他未要求的聚焦/通知交互。
