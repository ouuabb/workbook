# createRouter 与 history 模式

对应线上知识卡：[ROUTER4-1.2 createRouter 与 history 模式](https://cordis.234.wiki/cards/39332406-3391-4375-a565-29c1e3855586)

## 本练习练什么

把 hash 模式换成 history 模式，观察地址栏从 `/#/guide` 变为 `/guide`。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/GuideView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 create-router-history
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：当前用的是 `createWebHashHistory()` 占位，改成 `createWebHistory(import.meta.env.BASE_URL)`。

## 完成标准（可观察结果）

- 访问 `/guide` 时地址栏是 `/guide`，不再有 `#`；页面显示的 `location.hash` 为空。
- 从首页点击“指南”，URL 变化且页面显示 `history 模式`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么同样的 `/guide` 路由，用 hash 模式时地址栏是 `/#/guide`，用 history 模式时是 `/guide`？
- [U2] 为什么改成 history 模式后 `window.location.hash` 是空的？
