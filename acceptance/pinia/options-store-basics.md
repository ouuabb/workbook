# 验收单：options-store-basics

- 练习：`pinia/stages/03-options-store/05-options-store-basics`
- 知识卡：PINIA-3.1 Options Store 怎么写
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，double：0。
- [B2] 点击“加一”后 count 变为 1、double 变为 2；再次点击继续递增且 double 始终为 count 的两倍。
- [B3] 点击“加五”后 count 在现有值上增加 5，double 同步变为当前 count 的两倍。
- [C1] 只在 `src/stores/options-counter.js` 的 `state`、`getters`、`actions` 三个区块补全：state 返回 count 初始值，getter 计算 double，action `increment(amount = 1)` 修改 `this.count`；不修改 `src/App.vue`，不改用 Setup Store 写法。

## 理解题

- [U1] 为什么 `double` 应写在 getters 里，而不是在 `increment` 里同时修改 count 和 double？
  - 关键点：getter 是依赖 count 的派生状态；只需修改源状态 count，double 自动重算；手动维护两份状态容易漏改而不一致。
- [U2] Options Store 的 getter 中何时用 `state` 参数、何时需要用 `this`？
  - 关键点：getter 的第一个参数是 state，只依赖 state 时可用箭头函数；要访问其他 getter 或 store 方法时需用普通函数和 `this`；箭头函数没有自己的 `this`。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的 `$reset`、持久化、插件或额外 action。
