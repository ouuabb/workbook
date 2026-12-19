# 验收单：state-map-state

- 练习：`vuex/stages/02-state/03-state-map-state`
- 知识卡：VUEX-2.1 state 与 mapState
- 验收版本：1

## 必过项

- [B1] 页面初始显示根 `state.appName` 为 `Vuex 2.1 练习`，模块 `cart` 的 `items` 为 `苹果`、`香蕉`，`itemCount` 为 2。
- [B2] 点击“往购物车添加商品”后 `items` 列表多出一项，`itemCount` 自动加 1。
- [C1] 只在 `src/App.vue` 的 `computed` TODO 位置补全：用 `...mapState(['appName'])` 映射根 state，用 `...mapState('cart', ['items'])` 映射模块 items，用 `...mapState('cart', { itemCount: (state) => state.items.length })` 映射派生计数；不修改 `src/store/index.js`、`src/main.js`，不用直接读取 `$store.state` 或硬编码值代替这些映射，不引入额外依赖。

## 理解题

- [U1] `mapState('cart', ['items'])` 和 `mapState('cart', { itemCount: (state) => state.items.length })` 两种写法分别解决什么问题？
  - 关键点：数组形式把同名 state 字段映射为计算属性；对象形式可自定义组件里的属性名并传入函数，函数接收模块 state 来计算派生值；`itemCount` 不是 state 字段，需要由 `state.items.length` 得出。
- [U2] 为什么在 `cart` 模块里映射并添加商品后，`itemCount` 会自动变化？
  - 关键点：`itemCount` 的计算函数依赖响应式的 `state.items`；mutation 向 `items` 添加元素后触发依赖更新；使用该计算属性的视图随之重新渲染。
- [U3] 为什么根 state 的 `appName` 和 `cart` 模块的 state 在映射时要写不同的命名空间参数？
  - 关键点：`appName` 位于根 state，直接映射；`items` 位于 `cart` 模块下，读取路径是 `state.cart.items`；`mapState` 的第一个参数就是模块命名空间。

## 不检查

- 页面布局、配色、字体、按钮样式和列表装饰。
- 练习没有要求的 getter、action、路由、持久化或额外依赖。
