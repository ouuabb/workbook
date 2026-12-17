# scrollBehavior 细节

对应线上知识卡：[ROUTER4-5.3 scrollBehavior 细节](https://cordis.234.wiki/cards/0fa7a057-8bf8-4f5e-82a0-c0fc065c4ee0)

## 本练习练什么

实现三段式 `scrollBehavior`：优先 `savedPosition`，其次 `to.hash`，否则回顶部。

## 涉及文件

- `src/router/index.js（TODO）`
- `src/App.vue`
- `src/views/HomeView.vue`
- `src/views/LongView.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue-router4
npm run ex -- vue-router4 scroll-behavior
```

只想换端口时加 `--port 5174`。

## TODO 位置

- src/router/index.js：实现 `scrollBehavior(to, from, savedPosition)`：`savedPosition` 存在时返回它；`to.hash` 存在时返回 `{ el: to.hash, behavior: 'smooth' }`；否则返回 `{ top: 0 }`。

## 完成标准（可观察结果）

- 在“模拟”面板点三个按钮，依次显示 `{ top: 120 }`、`{ el: "#part-2", behavior: "smooth" }`、`{ top: 0 }`。
- 在长页面里点“跳到第 2 部分”（`/long#part-2`），页面会滚动到对应锚点。
- 普通前进到新页面后回到顶部。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `scrollBehavior` 要先判断 `savedPosition`，再判断 `to.hash`，最后才返回 `{ top: 0 }`？
- [U2] 为什么返回 `{ el: to.hash, behavior: 'smooth' }` 而不直接返回 `{ top: 0 }` 或手动写 `window.scrollTo`？
