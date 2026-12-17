# watch 的 deep 监听

对应线上知识卡：[VUE2-3.8 watch 的 deep 监听](https://cordis.234.wiki/cards/edc155dc-126e-4d95-9d6f-107aabf79023)

## 目标

用 `deep: true` 监听嵌套对象与数组内部变化，并记录 `next === previous` 验证深监听新旧值是同一引用。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-watch-deep
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `environment` 的 watcher 配置里保留 `deep: true`，并在 `handler(next, previous)` 中：`this.count += 1`，`this.sameRef = next === previous`，`this.snapshot = JSON.stringify(next.variables)`。
2. 修改环境名、变量 value、点击“追加变量”观察 deep 回调计数。
3. 思考并回答：如果只想监听变量第一项的 value，`watch` 的 key 或函数源该怎么写更省性能？

## 自检

- 初始 `count` 为 `0`；修改环境名后 `count` 变为 `1`，`sameRef` 显示 `true`。
- 修改变量 value 或追加变量时，`count` 持续增加，`snapshot` 同步成新的 JSON 字符串。
- `snapshot` 始终等于 `JSON.stringify(environment.variables)`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `deep: true` 起什么作用？监听整个 `environment` 对象时不加 `deep` 会怎样？
- [U2] 为什么 deep 回调里的 `next === previous` 是 `true`？
- [U3] 如果只想监听 `variables[0].value`，应该怎么写 `watch` 才更省性能？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
