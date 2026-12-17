# getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction

对应线上知识卡：[VUEX-4.2 getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction](https://cordis.234.wiki/cards/56816c95-c2ab-473b-bf42-9a0948a90204)

## 本练习练什么

实现一个返回函数的 getter 按 id 查询数据，并用 store.watch 观察 state 变化、用 subscribeAction 记录 action 分发。

## 涉及文件

- src/main.js
- src/App.vue（TODO）
- src/store/index.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex getter-args-watch-subscribe

## TODO 位置

- src/store/index.js：getters 目前为空，补上返回函数的 byId。
- src/App.vue：computed 里补上 ...mapGetters(['byId'])；created 里补上 this.$store.watch 与 this.$store.subscribeAction 的订阅并保存取消函数。

## 完成标准（可观察结果）

- 页面初始显示商品数量 1、byId(1) 结果为“苹果”、watch 观察到的数量为 0（初始值由 data 提供）、最近一次 action 为“无”。
- 点击“添加商品”后商品数量加 1，byId(1) 仍为“苹果”，watch 观察到的数量变为新长度，最近一次 action 变为 addItem。
- 离开页面时 watch 与 subscribeAction 的取消函数会被调用，不会报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `byId` 不能写成一个普通 getter 直接返回商品对象，而要返回一个函数？
- [U2] `store.watch` 和 `store.subscribeAction({ after })` 各自观察什么，区别是什么？
- [U3] 为什么页面初始 `watchedLength` 是 0，而不是 store 里实际的商品数量 1？
