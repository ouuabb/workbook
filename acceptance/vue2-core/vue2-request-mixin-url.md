# 验收单：vue2-request-mixin-url

- 练习：`vue2-core/stages/10-project-practice/57-vue2-request-mixin-url`
- 知识卡：VUE2-10.3 请求 mixin 与 URL 组装
- 验收版本：1

## 必过项

- [B1] 初始“组装结果”为 `https://api.example.com/users/42/posts?page=2&keyword=a%26b`（`empty` 被过滤，`a&b` 被编码为 `a%26b`）。
- [B2] 清空 `keyword` 输入框后“组装结果”变为 `https://api.example.com/users/42/posts?page=2`；修改 `userId` 输入框后对应地址中的 `users/42` 随之变化。
- [B3] “已有 ? 的地址”显示 `https://api.example.com/search?type=post&page=1`；“未命中的变量”显示 `https://api.example.com/users/{{missing}}`（占位符原样保留）。
- [C1] 只在 `src/mixins/requestRunner.js` 的 `resolveVariables` 与 `buildUrl` TODO 处实现：`resolveVariables` 只替换一层 `{{name}}` 且未命中保留原样；`buildUrl` 归一化 `baseUrl` 与 `path` 连接处的斜杠、用 `this.variables` 替换变量、过滤值为 `''`/`null`/`undefined` 的 query 项、键和值都用 `encodeURIComponent` 编码并用 `&` 连接、地址已有 `?` 时用 `&` 否则用 `?`；不改 `App.vue`，保留 `beforeDestroy` 调用 `cancelRequest` 的逻辑。

## 理解题

- [U1] 为什么 query 参数的键和值都必须用 `encodeURIComponent` 编码？
  - 关键点：`&`、`=`、`?`、`#`、空格等保留/特殊字符会破坏参数分隔和 URL 结构，导致参数解析错误或参数注入；键和值都编码后作为数据安全传输，服务端再解码。
- [U2] `requestRunner` 的 `beforeDestroy` 为什么要调用 `cancelRequest`？
  - 关键点：组件销毁时取消尚未完成的请求，避免请求回来后继续更新已销毁组件、产生竞态或资源泄漏；这是 mixin 统一提供的清理入口。

## 不检查

- 页面布局、配色、字体、输入框和预览区域样式。
- 本练习未要求的递归变量替换、复杂相对路径解析或真实网络请求。
