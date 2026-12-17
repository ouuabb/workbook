# mode、meta、scroll 与 404

对应线上知识卡：[ROUTER3-5.1 mode、meta、scroll 与 404](https://cordis.234.wiki/cards/9d5ad718-6273-4f12-a382-c02c0f64342e)

## 本练习练什么

通过路由 `meta` 更新页面标题，并用放在最后的通配路由 `*` 兜住未匹配地址显示 404。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/GuideView.vue`
- `src/views/NotFoundView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-mode-meta-scroll-404
```

## TODO 位置

- `src/router/index.js`：在路由表末尾补上 `{ path: '*', name: 'not-found', component: NotFoundView, meta: { title: '页面不存在' } }`，确保它排在所有静态路由之后。

## 完成标准（可观察结果）

- 点击“指南”后地址为 `/guide`，浏览器标签标题变为“指南 · Vue Router 3 练习”。
- 访问不存在的 `/missing` 时显示 404 页面且标签标题为“页面不存在 · Vue Router 3 练习”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么通配路由 `path: '*'` 必须放在路由表最后？
- [U2] 页面浏览器标题是如何随路由变化的，为什么 404 记录也必须配置 `meta.title`？
