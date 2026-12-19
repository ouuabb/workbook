# 验收单：options-store-this-reset

- 练习：`pinia/stages/03-options-store/06-options-store-this-reset`
- 知识卡：PINIA-3.2 Options Store 的 this、state 重置与 action 互调
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，double：0，quadruple：0。
- [B2] 点击“+1”后显示 count：1，double：2，quadruple：4。
- [B3] 点击“连续两次 +1”后 count 在当前值上增加 2，double 与 quadruple 随之更新。
- [B4] 点击“$reset 重置”后 count、double、quadruple 都回到 0。
- [C1] 只在 `src/stores/options-this.js` 补全 state、double、quadruple、add、increment、addTwice：quadruple 通过 `this.double` 访问另一个 getter，increment 通过 `this.add(1)` 复用 action，addTwice 调用两次 increment；不修改 `src/App.vue`，不覆盖内置 `$reset`。

## 理解题

- [U1] Options Store 的 getter/action 里，`this.double` 和 `this.add(1)` 为什么能访问同一 store 的成员？
  - 关键点：Options Store 把 getter 与 action 绑定到 store 实例上；`this` 指向 store，可访问 state、getter 和其他 action；把方法从 store 上解构后单独调用可能丢失正确的 `this`。
- [U2] 为什么 `$reset()` 能把 state 恢复到初始值，而 Setup Store 里通常没有它？
  - 关键点：Options Store 有 `state()` 工厂，`$reset` 用它生成初始 state 并写回；Setup Store 的初始状态保存在闭包里，没有可用于重建的 state 工厂，需要自行实现重置。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的持久化、插件或额外 store。
