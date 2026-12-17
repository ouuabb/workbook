# computed 与 method 的取舍

对应线上知识卡：[VUE2-3.3 computed 与 method 的取舍](https://cordis.234.wiki/cards/75bef880-04a9-4132-9879-e44eae247b46)

## 目标

把“过滤后的列表”放进 `computed`，把“需要参数的格式化/点击处理”放进 `methods`。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-computed-vs-method
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `visibleHistory`：`keyword` 去空格转小写后，按 `item.url.toLowerCase().includes(keyword)` 过滤；为空时返回原数组。
2. 实现 `formatTime(value)`：返回 `new Date(value).toLocaleTimeString('zh-CN')`。
3. 在模板里保持 `visibleHistory` 不带括号、`formatTime(item.at)` 带括号；改 `keyword` 观察列表实时过滤。

## 自检

- 输入 `orders` 后列表只剩 URL 含 orders 的项；清空关键词后恢复全部。
- 每一行都显示格式化后的本地时间，而不是原始时间戳。
- 点击“删除”后对应行消失。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么列表过滤适合放在 `computed` 的 `visibleHistory` 中，而时间格式化适合放在 `methods` 的 `formatTime` 中？
- [U2] 模板中为什么 `visibleHistory` 不带括号，而 `formatTime(item.at)` 要带括号和参数？
- [U3] `visibleHistory` 在关键词为空（或只含空格）时为什么要直接返回原数组？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
