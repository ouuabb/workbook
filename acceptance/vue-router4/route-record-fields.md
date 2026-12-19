# 验收单：route-record-fields

- 练习：`vue-router4/stages/02-routes/04-route-record-fields`
- 知识卡：ROUTER4-2.2 路由记录字段全解
- 验收版本：1

## 必过项

- [B1] 访问 `/old` 时显示 NewView，地址栏保持 `/old`，页面“name”显示 `new`。
- [B2] 访问 `/go` 后地址栏变为 `/new`，页面显示 NewView 且“name”为 `new`。
- [B3] 访问 `/user/7` 时 UserView 显示“props.id：7”，“params.id”也为 `7`。
- [C1] 只在 `src/router/index.js` 的 TODO 处为 `/new` 增加 alias、把 `/go` 改为 `redirect: '/new'` 并移除其组件、为 `/user/:id` 增加 `props: true`；保留其余路由与组件，不改 App 与视图文件，不引入额外依赖。

## 理解题

- [U1] `/old` 使用 alias、`/go` 使用 redirect，为什么前者地址栏保留 `/old`，后者变成 `/new`？
  - 关键点：alias 让同一路由记录拥有多个匹配地址，匹配后保留访问地址和 name；redirect 是导航重定向，会改为目标地址并重新匹配 `/new`。
- [U2] 给 `/user/:id` 加上 `props: true` 后，UserView 为什么既能用 `defineProps` 接收 id，又仍能通过 `route.params.id` 读取？
  - 关键点：`props: true` 让路由器把动态参数作为组件 props 传入；`route.params` 本身仍然保存当前路由参数；两种读取方式并存。

## 不检查

- 页面布局、配色、字体和导航样式。
- 本练习没有要求的守卫、懒加载、嵌套路由或额外依赖。
