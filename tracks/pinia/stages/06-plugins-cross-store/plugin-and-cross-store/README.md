# Pinia 插件与跨 store

对应线上知识卡：[PINIA-6.1 Pinia 插件与跨 store](https://cordis.234.wiki/cards/f9f940b2-ee9c-43f9-b494-e047ab061732)

## 本练习练什么

在已注册插件的 Pinia 中，让一个 store 的 action 调用另一个 store 的 action，保持依赖单向。

## 涉及文件

- `src/stores/checkout.js`
- `src/stores/cart.js`
- `src/plugins/log.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia plugin-and-cross-store
```

## TODO 位置

`src/stores/checkout.js`：在 `placeOrder` 中调用 `useCartStore()`，读取数量、写入 `lastOrder` 并调用 `cart.clear()`。

## 完成标准（可观察结果）

- 页面初始显示购物车 0 件、最近订单为空。
- 点击“加购”后购物车数量增加；点击“结算”后最近订单显示对应件数，购物车归零。
- 购物车为空时点击“结算”不会生成订单。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么要在 action 内调用 `useCartStore()`，而不是在模块顶层提前取 cart store 实例？
- [U2] 为什么清空购物车要调用 `cart.clear()`，而不是直接改 `cart.items`？
- [U3] 为什么插件必须在 store 第一次使用前通过 `pinia.use` 注册，且插件里的 `$subscribe` 要加 `detached: true`？
