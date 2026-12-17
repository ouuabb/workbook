# 组件内守卫与组合式守卫

对应线上知识卡：[ROUTER4-4.3 组件内守卫与组合式守卫](https://cordis.234.wiki/cards/2e8fcf73-3eca-44a9-ad87-0d557cb667e8)

## 本练习练什么

在编辑器页面用 `onBeforeRouteLeave` 拦截未保存草稿的离开，并记录拦截结果。

## 涉及文件

- `src/views/EditorView.vue（TODO）`
- `src/App.vue`
- `src/router/index.js`
- `src/views/HomeView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 in-component-guards
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/views/EditorView.vue：在 TODO 处注册 `onBeforeRouteLeave((to, from) => ...)`：`dirty` 为真时用 `window.confirm('有未保存内容，确定离开吗？')`，取消则 `return false` 并记录“已拦截”；确认则记录“已放行”。

## 完成标准（可观察结果）

- 在输入框输入内容后点“首页”，浏览器弹出确认框；点取消则留在编辑器，日志出现“已拦截”，`route.fullPath` 仍是 `/editor`。
- 确认离开后跳到首页，日志出现“已放行”。
- 没有输入内容时离开不再弹确认框。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么这里用 `onBeforeRouteLeave`，而不是在路由表里注册全局 `beforeEach` 来拦截未保存草稿？
- [U2] 确认框选择取消后为什么必须 `return false`，而选择确认时可以继续放行？
