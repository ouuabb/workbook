# 验收单：plugin-and-cross-store

- 练习：`pinia/stages/06-plugins-cross-store/13-plugin-and-cross-store`
- 知识卡：PINIA-6.1 Pinia 插件与跨 store
- 验收版本：1

## 必过项

- [B1] 页面初始显示购物车：0 件，最近订单：无。
- [B2] 点击“加购”后购物车件数增加。
- [B3] 有商品时点击“结算”后最近订单显示对应件数，购物车归零。
- [B4] 购物车为空时点击“结算”不生成订单，最近订单保持原值。
- [C1] 只在 `src/stores/checkout.js` 的 `placeOrder` 中实现：在 action 内调用 `useCartStore()` 读取 `itemCount`，为 0 时直接返回 null 且不写 `lastOrder`；非 0 时保存 `lastOrder` 并调用 `cart.clear()`；不直接修改 `cart.items`，不改 `src/main.js` 中插件注册位置，不修改 cart store。

## 理解题

- [U1] 为什么要在 action 内调用 `useCartStore()`，而不是在模块顶层提前取 cart store 实例？
  - 关键点：模块顶层求值时 Pinia 可能尚未安装或激活，`useStore` 依赖当前活动 Pinia；在 action 调用时应用已安装 Pinia，能拿到同一个 cart 实例；按需获取也避免 store 在初始化阶段相互依赖。
- [U2] 为什么清空购物车要调用 `cart.clear()`，而不是直接改 `cart.items`？
  - 关键点：跨 store 修改应通过对方暴露的 action；保持各 store 的状态封装与不变量；对方 action 内的改动会正常触发订阅和插件记录；直接改另一个 store 的 state 会破坏边界。
- [U3] 为什么插件必须在 store 第一次使用前通过 `pinia.use` 注册，且插件里的 `$subscribe` 要加 `detached: true`？
  - 关键点：插件只对注册后创建的 store 生效，已创建的 store 不会再被插件扩展；插件订阅不隶属于某个组件，`detached` 避免订阅随组件卸载被自动移除。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 控制台日志的具体措辞与格式。
- 本练习没有要求的持久化、路由或额外插件。
