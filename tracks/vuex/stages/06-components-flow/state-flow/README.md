# 项目状态流

对应线上知识卡：[VUEX-6.2 项目状态流](https://cordis.234.wiki/cards/35ae2633-4ffd-40fb-a5c2-6499cdb58d24)

## 本练习练什么

跑通一次完整状态流：组件 dispatch action，action 补全 id/时间并 commit mutation，mutation 修改模块 state，getter 派生结果回到视图。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js
- src/store/modules/requests.js（TODO）
- src/utils/format.js

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex state-flow

## TODO 位置

- src/store/modules/requests.js：createRequest action 目前是空函数体，补全生成 id/createdAt、组装请求对象、commit('ADD_REQUEST', request) 并 return request。

## 完成标准（可观察结果）

- 初始请求总数为 0，列表为空。
- 点击“新增请求”后请求总数加 1，列表顶部出现一条 GET https://example.com/api/1 格式的记录并带时间。
- 继续点击后每次总数递增、列表追加新记录且新记录排在最前（unshift）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 一次“新增请求”从组件到视图经过了哪些环节，为什么 action 不直接修改模块的 `state.requests`？
- [U2] 为什么新记录出现在列表最前，而不是追加在末尾？
- [U3] 为什么 `createRequest` 生成 `id` 和时间等字段放在 action 里，而不是放在 mutation 或组件里？
