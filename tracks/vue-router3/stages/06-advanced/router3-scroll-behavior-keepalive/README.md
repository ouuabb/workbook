# scrollBehavior 细节与 keep-alive/过渡下的滚动问题

对应线上知识卡：[ROUTER3-6.2 scrollBehavior 细节与 keep-alive/过渡下的滚动问题](https://cordis.234.wiki/cards/dc0f6a31-d4ce-4c6b-a62b-d64ae5e705bb)

## 本练习练什么

在 `scrollBehavior(to, from, savedPosition)` 中处理浏览器前进/后退恢复位置、锚点滚动与普通进入回顶。

本练习不接入 `<keep-alive>`、`<transition>` 或路由过渡组件；知识卡中 keep-alive/过渡对滚动的影响作为理解要点，用于识别真实项目中的边界，不要求在本练习中实现。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/LongView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router3
npm run ex -- vue-router3 router3-scroll-behavior-keepalive
```

## TODO 位置

- `src/router/index.js`：补全 `scrollBehavior`，有 `savedPosition` 时原样返回；有 `to.hash` 时返回 `{ selector: to.hash, offset: { x: 0, y: 80 } }`；否则返回 `{ x: 0, y: 0 }`。

## 完成标准（可观察结果）

- 从首页滚动到下方“第二部分”后点击锚点链接，页面滚动到该标题并保留 80px 偏移。
- 进入长页面并滚动后点击浏览器后退，再前进，滚动位置被恢复。
- 普通点击进入长页面时页面回到顶部。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `scrollBehavior` 要先判断 `savedPosition`，再判断 `to.hash`？
- [U2] 单页路由切换没有整页刷新，为什么还需要在 `scrollBehavior` 中为普通导航返回 `{ x: 0, y: 0 }`？
- [U3] 本练习没有把 `<router-view>` 包进 `<keep-alive>` 或 `<transition>`，为什么仍需要理解它们对滚动的影响？
