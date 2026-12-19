# 验收单：getters-and-helpers

- 练习：`pinia/stages/04-state-getters-actions/08-getters-and-helpers`
- 知识卡：PINIA-4.2 getters 与 helpers
- 验收版本：1

## 必过项

- [B1] 页面初始显示总额 230、已支付 180、已支付笔数 2、待支付笔数 1。
- [B2] 点击“新增待支付订单（+10）”后总额变为 240、待支付笔数变为 2，已支付金额不变。
- [B3] 点击“新增已支付订单（+20）”后已支付金额变为 200、已支付笔数变为 3。
- [C1] 只在 `src/stores/orders.js` 的四个 getter TODO 中补全 totalAmount、paidOrders、paidAmount、byStatus；保留 `src/App.vue` 现有的 `mapState`/`mapActions` 用法；不修改初始订单和 `addOrder`。

## 理解题

- [U1] 为什么 `totalAmount` 可用箭头函数直接读 `state.orders`，而 `paidOrders` 要写成普通函数并使用 `this.orders`？
  - 关键点：getter 第一个参数是 state，只依赖 state 时箭头函数即可；使用 `this` 访问 store 上的 state 或其他 getter 时必须是普通函数；箭头函数的 `this` 不指向 store。
- [U2] `byStatus` 为什么返回一个函数，而不是直接返回筛选后的数组？
  - 关键点：带参数的 getter 通过返回函数接收调用时的参数；模板每次调用 `byStatus('pending')` 才按参数过滤；底层 orders 变化时会重新求值。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的持久化、路由或额外 getter。
