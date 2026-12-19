# 验收单：vue2-watch-deep

- 练习：`vue2-core/stages/03-computed-watch/19-vue2-watch-deep`
- 知识卡：VUE2-3.8 watch 的 deep 监听
- 验收版本：1

## 必过项

- [B1] 初始 `count` 为 `0`；修改环境名输入框后 `count` 变为 `1`，`sameRef` 显示 `true`。
- [B2] 修改变量值或点击“追加变量”后 `count` 持续增加，`snapshot` 同步更新为 `JSON.stringify(environment.variables)` 的最新结果。
- [B3] 无论修改 `environment.name`、`variables[0].value` 还是追加变量，每次变化都触发一次 deep 回调（`count` 加 1），`snapshot` 始终与当前 `variables` 一致。

- [C1] 在 `src/App.vue` 中保留 `environment` watcher 的 `deep: true`，在 `handler(next, previous)` 中执行 `this.count += 1`、`this.sameRef = next === previous`、`this.snapshot = JSON.stringify(next.variables)`；不改 `environment` 初始结构与 `addVariable`，不引入额外依赖。

## 理解题

- [U1] `deep: true` 起什么作用？监听整个 `environment` 对象时不加 `deep` 会怎样？
  - 关键点：`deep: true` 让 watcher 递归遍历对象/数组内部各层级，任意嵌套属性变化都会触发回调；不加 `deep` 时只有 `environment` 的引用被整体替换才会触发，修改 `name` 或 `variables` 内部字段不会触发。
- [U2] 为什么 deep 回调里的 `next === previous` 是 `true`？
  - 关键点：deep 监听下变化发生在原对象内部，`environment` 的引用没有变；Vue 传给回调的 `next` 和 `previous` 指向同一个对象，所以严格相等为 `true`；要判断深层变化需用字段比较或 `JSON.stringify` 快照。
- [U3] 如果只想监听 `variables[0].value`，应该怎么写 `watch` 才更省性能？
  - 关键点：用字符串路径 `'environment.variables.0.value'` 或函数源 `() => this.environment.variables[0].value` 只收集这一层属性依赖；无需 `deep` 递归遍历整个对象，变化判断更精准，数据量大时避免额外的深度遍历开销。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的数组索引监听细节、性能基准或额外依赖。
