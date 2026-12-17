# getters 与派生状态

对应线上知识卡：[VUEX-3.1 getters 与派生状态](https://cordis.234.wiki/cards/6a88e4b0-51af-4a77-bb99-5dd3bcf83b22)

## 本练习练什么

在 store 里定义 getters 作为派生状态，并让一个 getter 通过 getters 参数依赖另一个 getter 的结果。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex getters-derived-state

## TODO 位置

- src/store/index.js 的 getters 目前为空：补上 total、completedCount、remaining 三个 getter，remaining 使用 getters.completedCount 计算。

## 完成标准（可观察结果）

- 页面初始显示 total 为 2、completedCount 为 1、remaining 为 1。
- 点击“添加未完成任务”后 total 加 1、remaining 加 1，completedCount 不变。
- 点击任意任务的“切换”后 completedCount 与 remaining 同步此消彼长，total 不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `remaining` 应该定义成 getter，而不是在每次 mutation 里手动维护 state 里的一个字段？
- [U2] `remaining` 写成 `getters.completedCount` 依赖和写成 `state.todos.filter(...)` 重新计算，在机制上有什么区别？
- [U3] 点击“添加未完成任务”后，为什么 `remaining` 会变而 `completedCount` 不变？
