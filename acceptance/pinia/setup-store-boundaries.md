# 验收单：setup-store-boundaries

- 练习：`pinia/stages/02-setup-store/04-setup-store-boundaries`
- 知识卡：PINIA-2.2 Setup Store 边界与 Options 对照
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，double：0，label：setup-boundary，且“$state 的键”只列出 `count`。
- [B2] 页面显示“typeof store.$reset：undefined”。
- [B3] 点击“加一”后 count 增加、double 为当前 count 的两倍，label 不变且仍不出现在 `$state` 的键中。
- [B4] 点击“手动重置”后 count 回到 0、double 回到 0。
- [C1] 只在 `src/stores/boundary.js` 补全：count 用 `ref`、double 用 `computed`、label 为普通字符串常量，返回 count、double、label、increment、resetCount；resetCount 自行把 count 置 0；不修改 `src/App.vue`，不覆盖或补写内置 `$reset`。

## 理解题

- [U1] 为什么普通字符串 `label` 能在页面上显示，却不进入 `store.$state`？
  - 关键点：Setup Store 只把返回的 ref/reactive 当作 state 挂入 `$state`；普通字符串不是响应式状态；它仍作为普通属性存在于 store 上但不纳入 `$state`。
- [U2] 为什么 Setup Store 上没有内置的 `$reset`，而 Options Store 有？
  - 关键点：Options Store 提供 `state()` 工厂，可重新取得初始 state 并写回；Setup Store 的初始状态留在 setup 闭包里，没有可调用的 state 工厂；因此需要自己写重置逻辑或保存初始快照。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的持久化、插件或为 Setup Store 额外补 `$reset`。
