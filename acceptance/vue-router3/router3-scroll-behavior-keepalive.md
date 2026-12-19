# 验收单：router3-scroll-behavior-keepalive

- 练习：`vue-router3/stages/06-advanced/12-router3-scroll-behavior-keepalive`
- 知识卡：ROUTER3-6.2 scrollBehavior 细节与 keep-alive/过渡下的滚动问题
- 验收版本：1

## 必过项

- [B1] 在首页向下滚动后点击“首页锚点 #part-2”，页面滚动到“第二部分”标题，并保留 80px 偏移。
- [B2] 进入 `/long` 并滚动到页面中间后点击浏览器后退，再点击前进，回到长页面时滚动位置恢复到之前的位置。
- [B3] 普通点击“长页面”从首页进入 `/long` 时页面回到顶部。
- [C1] 只修改 `src/router/index.js` 的 `scrollBehavior(to, from, savedPosition)`：有 `savedPosition` 时原样返回它；否则有 `to.hash` 时返回 `{ selector: to.hash, offset: { x: 0, y: 80 } }`；其他情况返回 `{ x: 0, y: 0 }`；不改路由表、`App.vue`、视图，也不新增 keep-alive 或过渡包装。

## 理解题

- [U1] 为什么 `scrollBehavior` 要先判断 `savedPosition`，再判断 `to.hash`？
  - 关键点：`savedPosition` 只在浏览器前进/后退触发 `popstate` 时由路由提供，代表已保存的历史滚动位置；应优先恢复历史位置；没有历史位置时才处理锚点滚动，最后才是普通导航回顶。
- [U2] 单页路由切换没有整页刷新，为什么还需要在 `scrollBehavior` 中为普通导航返回 `{ x: 0, y: 0 }`？
  - 关键点：SPA 只替换组件而不重新加载文档，浏览器不会自动把滚动位置重置；要显式返回目标滚动坐标，否则可能保留上一个页面的滚动位置；普通进入新页面按约定回到顶部。
- [U3] 本练习没有把 `<router-view>` 包进 `<keep-alive>` 或 `<transition>`，为什么仍需要理解它们对滚动的影响？
  - 关键点：`<keep-alive>` 会缓存组件实例，再次进入只触发 `activated`/`deactivated`、不重新 `created/mounted`，内部滚动位置可能被保留，需在 `activated` 中按策略重置或恢复；`<transition>` 会推迟 DOM 更新，锚点元素可能尚未渲染或页面高度在过渡期间变化，需要返回 Promise 等过渡结束再滚动；本练习只验证 `scrollBehavior` 本身。

## 不检查

- 页面布局、配色、字体、长页面占位高度、锚点标题样式和装饰。
- 本练习没有要求实际接入 `<keep-alive>` 或路由过渡组件，也不检查滚动平滑动画和额外历史记录行为。
