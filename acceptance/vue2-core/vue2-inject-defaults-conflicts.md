# 验收单：vue2-inject-defaults-conflicts

- 练习：`vue2-core/stages/07-provide-inject/45-vue2-inject-defaults-conflicts`
- 知识卡：VUE2-7.4 inject 的默认值、命名冲突与调试
- 验收版本：1

## 必过项

- [B1] 初始状态下页面显示 `appMeta：Vue2 Console / 2.0.0` 和 `theme：dark`，即使 App 的 `provide` 提供的是 `theme: 'light'`。
- [B2] 点击“移除 ChildLayout 的 provide 覆盖”后，`theme` 变为 `light`，`appMeta` 仍为 `Vue2 Console / 2.0.0`；再次点击按钮后 `theme` 恢复为 `dark`。
- [C1] 只在 `src/GrandchildBadge.vue` 中补全对象形式的 `inject`：`appMeta` 使用 `from: 'app:meta'` 且默认值用工厂函数返回 `{ name: '未知应用', version: '0.0.0' }`，`theme` 默认 `'light'`；同时实现 `computed.metaText` 返回 `appMeta.name + ' / ' + appMeta.version`；不改 `App.vue` 和 `ChildLayout.vue`。

## 理解题

- [U1] 为什么 `theme` 显示 `dark` 而不是 App 提供的 `light`？移除 ChildLayout 的覆盖后又为什么退回 `light`？
  - 关键点：`provide/inject` 按最近祖先优先，`inject` 从当前组件向上找最近的提供者；ChildLayout 位于 GrandchildBadge 与 App 之间，且提供 `theme: 'dark'`，因此覆盖 App 的值；ChildLayout 返回空对象后不再提供 `theme`，继续向上找到 App 的 `light`。
- [U2] 为什么对象类型的默认值要写成 `default: () => ({...})` 工厂函数，而不是直接写一个对象字面量？
  - 关键点：直接写对象会让默认对象引用被复用，多个组件实例或多次注入共享同一对象，修改会互相污染；工厂函数每次解析都返回新对象，保证默认值彼此隔离。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 未注入时的兜底文案在页面上的实际显示（需临时改源码才可观察），以及本练习未要求的其他注入项。
