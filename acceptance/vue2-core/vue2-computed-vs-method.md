# 验收单：vue2-computed-vs-method

- 练习：`vue2-core/stages/03-computed-watch/14-vue2-computed-vs-method`
- 知识卡：VUE2-3.3 computed 与 method 的取舍
- 验收版本：1

## 必过项

- [B1] 在过滤输入框输入 `orders` 后列表只剩 URL 含 `orders` 的项（`/api/orders`），清空关键词后恢复全部两条记录；关键词前后带空格或大小写不同时仍按去空格、小写规则匹配。
- [B2] 每一行显示格式化后的本地时间（如 `toLocaleTimeString('zh-CN')` 的结果），而不是原始时间戳 `1797000000000`。
- [B3] 点击某行“删除”后该行消失；过滤后没有任何匹配项时页面显示“没有匹配的记录”。

- [C1] 在 `src/App.vue` 中用 `computed` 实现 `visibleHistory`（`keyword.trim().toLowerCase()` 为空返回原数组，否则按 `item.url.toLowerCase().includes(keyword)` 过滤），在 `methods` 中实现 `formatTime(value)` 返回 `new Date(value).toLocaleTimeString('zh-CN')`；模板保持 `visibleHistory` 不带括号、`formatTime(item.at)` 带括号；不改初始数据与 `remove`，不引入额外依赖。

## 理解题

- [U1] 为什么列表过滤适合放在 `computed` 的 `visibleHistory` 中，而时间格式化适合放在 `methods` 的 `formatTime` 中？
  - 关键点：`computed` 适合无参数、依赖响应式数据的派生结果，可缓存并在依赖变化时自动重算；`formatTime` 需要接收每行的 `item.at` 参数，带参数的调用不方便用 `computed` 缓存，用方法按需计算；取舍依据是有无参数、是否需要缓存与复用。
- [U2] 模板中为什么 `visibleHistory` 不带括号，而 `formatTime(item.at)` 要带括号和参数？
  - 关键点：`computed` 在实例上以属性方式访问，模板中直接写 `visibleHistory`；`methods` 是函数，必须写成 `formatTime(item.at)` 才会调用并传入当前行的时间。
- [U3] `visibleHistory` 在关键词为空（或只含空格）时为什么要直接返回原数组？
  - 关键点：`keyword.trim().toLowerCase()` 为空说明没有过滤条件；应返回原始 `this.history` 以展示全部记录并避免无意义的过滤和新建数组；同时 `trim`/转小写保证匹配不受前后空格和大小写影响。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的搜索防抖、排序、分页或额外依赖。
