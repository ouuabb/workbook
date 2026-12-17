# 请求 mixin 与 URL 组装

对应线上知识卡：[VUE2-10.3 请求 mixin 与 URL 组装](https://cordis.234.wiki/cards/6c6d1150-fc6e-4e4d-83a9-14c757bf2163)

## 目标

在 `src/mixins/requestRunner.js` 中实现变量替换与 URL 组装，让 `src/App.vue` 通过 mixin 提供的 `buildUrl` 实时预览组装结果。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-request-mixin-url
```

## 任务

1. 打开 `src/mixins/requestRunner.js`，实现 `resolveVariables(text, variables)`：
   - 把字符串中的 `{{name}}` 占位符替换为 `variables[name]`；
   - 未命中的占位符原样保留（不要递归替换替换结果里的 `{{...}}`）；
   - 只替换一层，`variables` 里没有对应键时保留占位符。
2. 实现 `buildUrl(baseUrl, path, query)`：
   - 拼接 `baseUrl` 与 `path`，若 `baseUrl` 以 `/` 结尾且 `path` 以 `/` 开头，去掉其中一个 `/`；
   - 用 `this.variables` 对拼好的地址做变量替换；
   - 过滤值为 `''`、`null`、`undefined` 的 query 项；
   - 键和值都用 `encodeURIComponent` 编码后用 `&` 连接；
   - 地址中已有 `?` 时用 `&` 追加，否则用 `?`。
3. 不要改 `src/App.vue`，修改输入框时预览应随响应式数据自动更新。

## 自检

- 初始“组装结果”为 `https://api.example.com/users/42/posts?page=2&keyword=a%26b`（`empty` 被过滤，`a&b` 被编码为 `a%26b`）。
- 把 `keyword` 输入框清空后，`keyword=` 这一项也被过滤掉，只剩 `?page=2`。
- “已有 ? 的地址”为 `https://api.example.com/search?type=post&page=1`，使用 `&` 追加。
- “未命中的变量”为 `https://api.example.com/users/{{missing}}`，占位符原样保留。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 query 参数的键和值都必须用 `encodeURIComponent` 编码？
- [U2] `requestRunner` 的 `beforeDestroy` 为什么要调用 `cancelRequest`？

## 你可以先看

- `src/mixins/requestRunner.js` 的 `TODO` 注释。
- `src/App.vue` 中三个 `computed` 如何调用 `buildUrl`。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
