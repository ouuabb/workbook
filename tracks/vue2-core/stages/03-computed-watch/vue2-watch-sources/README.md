# watch 的监听源：路径、函数与数组

对应线上知识卡：[VUE2-3.7 watch 的监听源：路径、函数与数组](https://cordis.234.wiki/cards/0b37a9be-b852-4687-9cc4-1278318ea1e6)

## 目标

分别用字符串路径、方法名、`$watch` 函数源监听嵌套字段与表达式，理解不同监听源的写法与取舍。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-watch-sources
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `watch['form.baseUrl'](next, previous)`：往 `this.entries` push `'路径监听 baseUrl：' + previous + ' → ' + next`。
2. 实现 `watch['form.name']` 的方法名写法：在 `methods` 里写 `markChanged()`（`this.changed = true`），把 `watch` 的 `'form.name'` 改成 `'markChanged'` 字符串。
3. 在 `mounted` 里用 `this.$watch(() => this.form.name + '|' + this.form.baseUrl, (next) => { this.fnLog = next })` 注册函数源，把返回的取消函数存到 `this.stopFnWatch`。
4. 在 `beforeDestroy` 调用 `this.stopFnWatch && this.stopFnWatch()`。

## 自检

- 修改 baseUrl 时，记录里出现“路径监听 baseUrl：…”一条；修改 name 不会出现这条。
- 修改 name 后 `changed` 变为 `true`。
- 修改 name 或 baseUrl 时，`fnLog` 同步显示 `name|baseUrl` 的新组合。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 字符串路径监听 `'form.baseUrl'` 与函数源监听 `() => this.form.name + '|' + this.form.baseUrl` 各有什么取舍？
- [U2] `watch` 中写方法名字符串 `'markChanged'` 代表什么？它和直接内联写 `markChanged() {}` 有什么区别？
- [U3] 为什么 `this.$watch` 返回的取消函数要保存到 `this.stopFnWatch`，并在 `beforeDestroy` 中调用？
- [U4] 函数源监听 `fnLog` 在初始化时会不会立即执行？它什么时候开始有值？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
