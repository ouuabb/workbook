# 验收单：vue2-object-freeze

- 练习：`vue2-core/stages/02-reactivity/11-vue2-object-freeze`
- 知识卡：VUE2-2.4 Object.freeze 与不可变快照
- 验收版本：1

## 必过项

- [B1] 点击“直接改冻结快照”后，页面“提示”显示 `TypeError`，`snapshot` 预览内容保持不变（没有出现 `theme`）。
- [B2] 点击“拷贝后追加集合”后，`snapshot` 预览的 `collections` 中出现新集合项，页面随之更新；多次点击继续追加且不报错。
- [B3] 通过 `addCollection` 修改后的快照与原始 `EMPTY_SNAPSHOT` 不是同一引用，原冻结常量仍为空数组，未被拷贝后的 `push` 改动。

- [C1] 在 `src/App.vue` 中用 `Object.freeze({ collections: [], history: [], settings: {} })` 定义 `EMPTY_SNAPSHOT`；`cloneSnapshot` 返回新对象且 `collections`/`history` 用 `slice()`、`settings` 用对象展开拷贝；`tryMutate` 用 `try/catch` 把 `error.name` 写入 `message`；`addCollection` 先克隆再向副本 `collections` `push` 一项并整体赋回 `this.snapshot`；不直接修改冻结常量，不引入额外依赖。

## 理解题

- [U1] 为什么尝试 `this.snapshot.settings.theme = 'dark'` 会得到 `TypeError`？
  - 关键点：`Object.freeze` 使对象不可扩展、已有属性不可写/不可配置；在严格模式（单文件组件模块代码默认严格模式）下给只读属性赋值会抛出 `TypeError`；非严格模式下会静默失败。
- [U2] 为什么被 `Object.freeze` 冻结的对象不能被 Vue 2 观察为响应式？
  - 关键点：Vue 2 的响应式实现需要用 `Object.defineProperty` 把属性改写为 getter/setter；冻结对象的属性不可配置，无法重新定义；因此 Vue 会跳过/无法观测冻结对象，要更新只能整体替换成普通副本。
- [U3] `cloneSnapshot` 为什么要分别用 `slice()` 和 `{ ...snapshot.settings }` 拷贝，而不能直接返回 `snapshot` 或只做顶层浅拷贝？
  - 关键点：`collections`、`history` 是数组，`slice()` 复制出新数组避免共享引用；`settings` 用对象展开复制出新对象；只做顶层浅拷贝仍会共享内层数组/对象，`push` 会改到原冻结常量或旧快照；逐层拷贝保证不修改旧引用。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的深度克隆库、不可变数据结构库或额外依赖。
