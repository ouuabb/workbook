# computed 的依赖边界与副作用

对应线上知识卡：[VUE2-3.5 computed 的依赖边界与副作用](https://cordis.234.wiki/cards/995f9734-4e09-46fc-afb5-89d80102a933)

## 目标

用 `computed` 解析 URL 中的 `{{变量}}`，并把“记录预览变化”这类副作用放到 `watch`，理解依赖边界。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-computed-side-effects
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `parsedUrl`：只读取 `rawUrl` 与 `environment.variables`，用正则 `/\{\{(\w+)\}\}/g` 把 `{{变量名}}` 替换为变量值，找不到变量时保留原样。
2. 实现 `hasUnresolvedVariable`：判断 `this.parsedUrl` 是否仍包含 `/\{\{\w+\}\}/`。
3. 实现 `environmentLabel`：返回 `this.environment.name || '未选择环境'`。
4. 在 `watch` 的 `parsedUrl(value)` 里把 `'预览已变化：' + value` 写入 `this.log`（不要在 computed 里写日志）。

## 自检

- 初始显示中间含一个未解析的 `{{missing}}`，`hasUnresolvedVariable` 为 `true`，日志为空。
- 在 userId 输入框改成 `99` 后，解析结果变成 `/users/99/...`，日志出现一条“预览已变化：…”。
- 点击“清空/恢复环境名”时 `environmentLabel` 在环境名与“未选择环境”之间切换。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
