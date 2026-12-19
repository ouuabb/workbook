# 验收单：guard-types

- 练习：`vue-router4/stages/04-guards/08-guard-types`
- 知识卡：ROUTER4-4.1 三类路由守卫
- 验收版本：1

## 必过项

- [B1] 从 `/` 点击“关于”后，“守卫日志”新增三条记录，顺序为 `beforeEach -> /about`、`beforeResolve -> /about`、`afterEach -> /about`。
- [B2] 再从 `/about` 返回 `/` 后，日志在原有三条之后继续新增一组三条 `/` 的记录，两组都保留。
- [B3] 在目标路由确认进入后，日志中的 `afterEach` 记录才出现，且页面地址与当前路由已切换为目标路径。
- [C1] 只在 `src/router/index.js` 的 TODO 处注册 `beforeEach`、`beforeResolve`、`afterEach` 三个全局守卫并向现有 `guardLog` 追加要求的字符串；不改路由表、`guardLog` 定义或 `App.vue`，不引入额外依赖。

## 理解题

- [U1] 为什么日志顺序固定是 beforeEach → beforeResolve → afterEach？
  - 关键点：beforeEach 在导航开始时先执行；beforeResolve 在所有组件内守卫和异步路由组件解析完后、导航确认前执行；afterEach 在导航确认并完成后执行。
- [U2] 为什么不能在 `afterEach` 里通过 `return false` 取消这次导航？
  - 关键点：afterEach 执行时导航已经确认并生效，该钩子不再接收 `next` 控制流程；它只适合记录日志、改标题等副作用，不能阻止已完成的跳转。

## 不检查

- 页面布局、配色、字体和日志列表样式。
- 本练习没有要求的登录校验、重定向、404 或额外依赖。
