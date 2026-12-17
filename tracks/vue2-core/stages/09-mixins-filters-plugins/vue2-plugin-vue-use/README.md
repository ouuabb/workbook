# 插件与 Vue.use

对应线上知识卡：[VUE2-9.4 插件与 Vue.use](https://cordis.234.wiki/cards/a961ee9d-475d-4b30-af81-d1b228f0379f)

## 目标

补全 `src/plugins/notify.js` 的 `install` 方法，并在 `src/main.js` 的 `new Vue` 之前通过 `Vue.use` 安装插件，向所有组件提供 `$notify` 与 `v-focus` 指令。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-plugin-vue-use
```

## 任务

1. 打开 `src/plugins/notify.js`，在 `install(Vue, options = {})` 中：
   - 读取 `options.prefix`，默认 `'[app]'`；
   - 在 `Vue.prototype` 上挂载 `$notify(message)`：把 `` `${prefix} ${message}` `` 追加到调用组件的 `this.messages` 数组；
   - 用 `Vue.directive('focus', { inserted(el) { el.focus() } })` 注册全局 `focus` 指令。
2. 打开 `src/main.js`，引入 `./plugins/notify`，并在 `new Vue(...)` 之前调用 `Vue.use(notify, { prefix: '[vue2-practice]' })`。
3. 不要改 `src/App.vue`。

## 自检

- 页面“插件状态”显示“已安装”，输入框在页面加载后自动获得焦点（`v-focus` 生效）。
- 点击“发送通知”后，下方列表出现一条 `[vue2-practice] 通知已发送`；再点一次会追加第二条。
- 如果去掉 `main.js` 里的 `Vue.use`，页面状态会显示“未安装”且按钮禁用，说明插件必须在 `new Vue` 之前安装。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 这个插件通过 `Vue.prototype` 和 `Vue.directive` 注册了哪些全局能力？插件还可以注册什么？
- [U2] 如果对同一个插件重复调用 `Vue.use(notify, ...)` 会怎样？

## 你可以先看

- `src/plugins/notify.js` 与 `src/main.js` 的 `TODO` 注释。
- `src/App.vue` 中的 `$notify` 调用与 `v-focus` 用法。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
