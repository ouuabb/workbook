# modules、namespaced 与动态模块

对应线上知识卡：[VUEX-3.2 modules、namespaced 与动态模块](https://cordis.234.wiki/cards/9416bc85-8896-4e8e-ae22-92dfc45dddbf)

## 本练习练什么

用 store.registerModule 动态注册一个 namespaced 子模块，再用 unregisterModule 移除，观察动态模块的 state 与命名空间 getter。

## 涉及文件

- src/main.js
- src/App.vue（TODO）
- src/store/index.js
- src/store/modules/counter.js

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex modules-dynamic-register

## TODO 位置

- src/App.vue 的 register 与 unregister 方法目前为空：分别补上 registerModule('counter', counterModule) 与 unregisterModule('counter') 调用。

## 完成标准（可观察结果）

- 初始显示 counter 模块未注册，count 与 double 为“未注册”。
- 点击“registerModule('counter')”后显示已注册、count 为 0、double 为 0。
- 点击“counter/increment +1”后 count 加 1、double 翻倍；点击 unregisterModule 后回到未注册状态，再次注册时 count 重置为 0。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 在根 store 的 `modules` 选项里静态注册，和运行时调用 `registerModule` 注册，区别是什么？
- [U2] 为什么 `unregisterModule('counter')` 之后再次注册，`count` 会从 0 开始而不是保留之前的值？
- [U3] 为什么 `increment` 要提交为 `counter/increment`，而不是直接提交 `increment`？
