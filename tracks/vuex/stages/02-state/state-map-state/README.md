# state 与 mapState

对应线上知识卡：[VUEX-2.1 state 与 mapState](https://cordis.234.wiki/cards/94469c84-36a5-433e-a709-6411a9d9c480)

## 本练习练什么

从根 state 与 namespaced 模块 state 读取数据，并用 mapState 把 state 映射为组件的计算属性。

## 涉及文件

- src/main.js
- src/App.vue（TODO）
- src/store/index.js

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex state-map-state

## TODO 位置

- src/App.vue 的 computed 目前是空的：依次补上 ...mapState(['appName'])、...mapState('cart', ['items']) 和对象形式的 ...mapState('cart', { itemCount: (state) => state.items.length })。

## 完成标准（可观察结果）

- 页面顶部显示根 state 的 appName（Vuex 2.1 练习）。
- 页面显示购物车 items 列表（苹果、香蕉）以及 itemCount 为 2。
- 点击“往购物车添加商品”后 items 列表多出一项，itemCount 自动加 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `mapState('cart', ['items'])` 和 `mapState('cart', { itemCount: (state) => state.items.length })` 两种写法分别解决什么问题？
- [U2] 为什么在 `cart` 模块里映射并添加商品后，`itemCount` 会自动变化？
- [U3] 为什么根 state 的 `appName` 和 `cart` 模块的 state 在映射时要写不同的命名空间参数？
