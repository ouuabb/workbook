# 验收单：flow-strict-plugins

- 练习：`vuex/stages/01-basics/02-flow-strict-plugins`
- 知识卡：VUEX-1.2 Vuex 单向数据流、严格模式、开发环境与插件
- 验收版本：1

## 必过项

- [B1] 点击“提交 mutation +1”后 `count` 加 1，浏览器控制台打印 `[mutation] increment 1`。
- [B2] 开发模式下点击“绕过 mutation 直接改 state”后，控制台出现包含 `do not mutate vuex store state outside mutation handlers` 的 Vuex 严格模式报错。
- [B3] 点击“分发 action 异步 +1”后约 300ms `count` 加 1，控制台有对应的 mutation 日志。
- [C1] 只在 `src/store/index.js` 补全：`strict` 使用已有的 `isDev`，`createLogPlugin` 返回接收 `store` 的插件函数，在内部用 `store.subscribe` 记录 `mutation.type` 与 `mutation.payload`，保存并返回 `subscribe` 的取消函数；`plugins` 数组使用 `createLogPlugin()`。不改 `src/App.vue`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 为什么严格模式只在开发环境开启，而不是在生产环境也一直打开？
  - 关键点：严格模式需要深度 watch state 来发现绕过 mutation 的修改；有额外性能开销；开发环境用于及时发现违规，生产环境通常关闭。
- [U2] 日志插件里的 `store.subscribe` 是什么时候被登记的，返回的函数有什么用？
  - 关键点：插件函数在创建 store 时执行一次；`subscribe` 注册的监听在每次 mutation 完成后被调用；它返回取消订阅函数，可用于停止监听。
- [U3] 为什么“直接改 state”在严格模式下会被 Vuex 报错，而 mutation 里的修改不会？
  - 关键点：Vuex 用深度 watcher 对比 mutation 前后的 state；`mutation` 执行期间的修改被允许；在 mutation 回调之外修改 state 会被检测为非法修改。

## 不检查

- 页面布局、配色、字体、按钮样式和页面提示文案的样式。
- 练习没有要求的日志格式扩展、持久化、动态插件或额外依赖。
