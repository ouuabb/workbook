# modules 与 namespaced

对应线上知识卡：[VUEX-5.1 modules 与 namespaced](https://cordis.234.wiki/cards/e34a115a-8338-4b97-97e2-519c8a077b18)

## 本练习练什么

为子模块开启 namespaced，在组件里用带模块名的 mapState/mapGetters/mapActions 读写模块数据，并由根 getter 通过 rootGetters 转发模块 getter。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js（TODO）
- src/store/modules/cart.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex modules-namespaced

## TODO 位置

- src/store/modules/cart.js：namespaced 目前为 false，改为 true。
- src/store/index.js：根 getter totalItems 目前固定返回 0，改为返回 rootGetters['cart/count']。

## 完成标准（可观察结果）

- 初始根 getter totalItems 为 0，cart 模块 getter count 为 0。
- 点击“调用 cart/addItem”后 cart 的 items 增加一项，cartCount 与 totalItems 同步加 1。
- 浏览器控制台没有 unknown action/getter type 之类的 Vuex 警告。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么根 getter `totalItems` 要通过形参 `rootGetters['cart/count']` 读取，而不能直接用 `getters.count`？
- [U2] 为什么把 `namespaced` 改成 `true` 后，组件里 `mapState('cart', ['items'])`、`mapGetters('cart', { cartCount: 'count' })` 和 `mapActions('cart', { add: 'addItem' })` 才能正确对应模块内容？
- [U3] 如果保持 `namespaced: false`，即使把 `totalItems` 写成 `rootGetters['cart/count']` 或保留组件的 `cart/` 映射，会看到什么现象？
