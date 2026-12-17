# 路由对象（$router/$route、useRouter/useRoute、resolve）

对应线上知识卡：[ROUTER4-6.2 路由对象（$router/$route、useRouter/useRoute、resolve）](https://cordis.234.wiki/cards/d5d9f8e9-875c-48fc-a58a-99aff075e532)

## 本练习练什么

在组件里用 `useRoute` 读当前路由、用 `useRouter` 做导航，并用 `router.resolve` 解析目标地址。

## 涉及文件

- `src/App.vue（TODO）`
- `src/router/index.js`
- `src/views/HomeView.vue`
- `src/views/ItemView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 router-route-objects
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/App.vue：补全 `resolved`：用 `router.resolve({ name: 'item', params: { id: 42 }, query: { tab: 'info' } })` 的结果赋给 `resolved`。
- src/App.vue：补全 `goItem()`：用 `router.push({ name: 'item', params: { id: 7 } })` 跳转。

## 完成标准（可观察结果）

- 页面“解析结果 resolved.fullPath”显示 `/items/42?tab=info`。
- 点击“用 push 跳到 /items/7”后跳到 `/items/7`，页面显示当前 name、params、matched 数量。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `route.path` 和 `route.fullPath` 有什么区别？访问 `/items/7?tab=info#top` 时两者各包含什么？
- [U2] 为什么用 `router.resolve({ name: 'item', params: { id: 42 }, query: { tab: 'info' } })` 能直接算出 `/items/42?tab=info`，而不是只有真正跳转后才拿得到？
