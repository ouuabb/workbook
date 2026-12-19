# 验收单：vue2-watch-sources

- 练习：`vue2-core/stages/03-computed-watch/18-vue2-watch-sources`
- 知识卡：VUE2-3.7 watch 的监听源：路径、函数与数组
- 验收版本：1

## 必过项

- [B1] 修改 `baseUrl` 输入框时列表追加一条“路径监听 baseUrl：<旧值> → <新值>”；只修改 `name` 时不会追加这条路径监听记录。
- [B2] 修改 `name` 后 `changed` 变为 `true`（通过 `watch` 中的方法名字符串 `'markChanged'` 调用到 `methods.markChanged`）。
- [B3] 修改 `name` 或 `baseUrl` 后函数源 `fnLog` 同步显示新的 `name|baseUrl` 组合；离开组件时 `beforeDestroy` 调用 `this.stopFnWatch && this.stopFnWatch()` 不报错。

- [C1] 在 `src/App.vue` 中 `watch['form.baseUrl']` 往 `this.entries` push `'路径监听 baseUrl：' + previous + ' → ' + next`；把 `watch['form.name']` 的处理器改为方法名字符串 `'markChanged'`；在 `mounted` 用 `this.$watch(() => this.form.name + '|' + this.form.baseUrl, cb)` 注册函数源并把取消函数存入 `stopFnWatch`；在 `beforeDestroy` 调用 `this.stopFnWatch && this.stopFnWatch()`；不改 `data` 初值，不引入额外依赖。

## 理解题

- [U1] 字符串路径监听 `'form.baseUrl'` 与函数源监听 `() => this.form.name + '|' + this.form.baseUrl` 各有什么取舍？
  - 关键点：字符串路径写法简短，适合监听单个已存在的嵌套字段；函数源可以组合多个表达式或任意计算逻辑，依赖函数执行时读取的所有响应式属性，更灵活；需要组合多个字段时用函数源，单个路径用字符串即可。
- [U2] `watch` 中写方法名字符串 `'markChanged'` 代表什么？它和直接内联写 `markChanged() {}` 有什么区别？
  - 关键点：字符串 `'markChanged'` 指向组件 `methods` 中的同名方法作为处理器；效果等同于内联定义回调；把逻辑放在方法里便于复用和命名，注意这里写的是方法名字符串而不是直接调用方法的结果。
- [U3] 为什么 `this.$watch` 返回的取消函数要保存到 `this.stopFnWatch`，并在 `beforeDestroy` 中调用？
  - 关键点：`this.$watch` 返回取消监听函数，保存引用才能在需要时停止监听；组件销毁时调用可清理遗留的 watcher，避免继续响应数据变化或造成内存泄漏；不保存就无法注销。
- [U4] 函数源监听 `fnLog` 在初始化时会不会立即执行？它什么时候开始有值？
  - 关键点：`$watch` 未设置 `immediate` 时不会立即执行，初始 `fnLog` 仍为“（暂无）”；当 `form.name` 或 `form.baseUrl` 发生变化后回调执行，才显示新的组合值。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的深度监听、通配路径或额外依赖。
