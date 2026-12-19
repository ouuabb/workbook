# 验收单：vue2-computed-cache

- 练习：`vue2-core/stages/03-computed-watch/13-vue2-computed-cache`
- 知识卡：VUE2-3.2 computed 的缓存机制
- 验收版本：1

## 必过项

- [B1] 首次打开页面时 `formattedBody` 执行次数显示为 `1`，`formattedBody` 预览为缩进 2 空格的 JSON 文本（`body` 为 `{"a":1,"b":2}`），`bodyLength` 等于格式化后字符串的长度。
- [B2] 点击“只重渲染（不改数据）”后，重渲染计数 `tick` 增加，但 `formattedBody` 执行次数仍为 `1`（缓存命中），预览不变。
- [B3] 点击“刷新（refreshToken + 1）”后 `formattedBody` 执行次数加 1；把 `body` 改成另一段内容（或切换 `contentType`）后执行次数也会重新增加，预览与 `bodyLength` 同步更新。

- [C1] 在 `src/App.vue` 的 `formattedBody` 中显式读取 `this.refreshToken`，`contentType` 含 `json` 时在 `try/catch` 里用 `JSON.parse` + `JSON.stringify(..., null, 2)` 格式化、失败返回 `this.body`，否则返回 `this.body`，每次执行 `runs += 1`；`bodyLength` 返回 `this.formattedBody.length`；保留模块级 `runs` 与 `readRuns()` 及按钮逻辑，不引入额外依赖。

## 理解题

- [U1] 为什么点击“只重渲染”让组件重新渲染了，`formattedBody` 却不会重新执行？
  - 关键点：`computed` 会缓存求值结果；它的响应式依赖（`body`、`contentType`、`refreshToken`）没有变化时，模板再次读取直接返回缓存值，不重新执行 getter；`tick` 不在 `formattedBody` 的依赖中，只触发组件重渲染。
- [U2] 为什么 `formattedBody` 开头要显式读取 `this.refreshToken`？
  - 关键点：`computed` 只追踪 getter 执行期间读取过的响应式属性；不读 `refreshToken` 就不能建立依赖，点“刷新”改它不会使缓存失效；显式读取后修改 `refreshToken` 才会让 `formattedBody` 重新求值。
- [U3] 为什么 `JSON.parse` 要放在 `try/catch` 里，解析失败要返回 `this.body`？
  - 关键点：`body` 可以是任意文本，非法 JSON 时 `JSON.parse` 会抛异常并中断渲染；捕获后回退到原始 `body` 可保证页面继续可用；`contentType` 不含 `json` 时也不需要解析，直接返回原文。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的防抖、性能剖析、其他格式化选项或额外依赖。
