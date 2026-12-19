# 验收单：modules-namespaced

- 练习：`vuex/stages/05-modules-store/09-modules-namespaced`
- 知识卡：VUEX-5.1 modules 与 namespaced
- 验收版本：1

## 必过项

- [B1] 页面初始显示根 getter `totalItems` 为 0、`cart` 模块 getter `cartCount` 为 0、`items` 为空。
- [B2] 点击“调用 cart/addItem”后 `cart` 的 `items` 增加一项，`cartCount` 与 `totalItems` 同步加 1。
- [B3] 点击按钮前后浏览器控制台没有 `unknown action type`、`unknown getter type` 之类的 Vuex 警告。
- [C1] 只修改两处 TODO：`src/store/modules/cart.js` 将 `namespaced` 从 `false` 改为 `true`；`src/store/index.js` 将根 getter `totalItems` 改为返回 `rootGetters['cart/count']`。保留模块原有 state、getter、mutation、action 名称和组件已有映射写法，不修改 `src/App.vue`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 为什么根 getter `totalItems` 要通过形参 `rootGetters['cart/count']` 读取，而不能直接用 `getters.count`？
  - 关键点：`cart` 模块开启 `namespaced` 后，其 getter 以 `cart/count` 注册在根 getters 下；根 getter 的 `getters` 参数是根命名空间的 getters，模块 getter 不在根命名空间直接用 `count` 暴露；需要通过 `rootGetters` 按带前缀的名字访问。
- [U2] 为什么把 `namespaced` 改成 `true` 后，组件里 `mapState('cart', ['items'])`、`mapGetters('cart', { cartCount: 'count' })` 和 `mapActions('cart', { add: 'addItem' })` 才能正确对应模块内容？
  - 关键点：`namespaced` 让模块的 state、getters、mutations、actions 都归入 `cart/` 命名空间；带命名空间参数的辅助函数按 `cart/…` 查找模块 getter/action；state 通过模块路径 `cart.items` 读取。
- [U3] 如果保持 `namespaced: false`，即使把 `totalItems` 写成 `rootGetters['cart/count']` 或保留组件的 `cart/` 映射，会看到什么现象？
  - 关键点：模块 getter/action/mutation 以未加前缀的名字注册；`cart/count` getter 和 `cart/addItem` action 不存在，映射后调用会得到 unknown getter/action type 警告，`totalItems` 也拿不到正确值。

## 不检查

- 页面布局、配色、字体、按钮样式和列表展示样式。
- 练习没有要求的模块重构、`createNamespacedHelpers` 改写、持久化或额外依赖。
