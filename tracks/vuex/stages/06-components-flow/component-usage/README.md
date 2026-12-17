# 组件里怎么用 Vuex

对应线上知识卡：[VUEX-6.1 组件里怎么用 Vuex](https://cordis.234.wiki/cards/bdcd3cab-4f55-4381-b801-da8f9e16259d)

## 本练习练什么

在组件里用 mapState/mapGetters 读取 Vuex 数据，并用组件本地 data 承载表单草稿，提交时通过 mutation 写回 store。

## 涉及文件

- src/main.js
- src/App.vue（TODO）
- src/store/index.js

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex component-usage

## TODO 位置

- src/App.vue：computed 补上 ...mapState(['nickname']) 与 ...mapGetters(['greeting'])；save 方法补上 this.$store.commit('SET_NICKNAME', this.draft) 调用。

## 完成标准（可观察结果）

- 初始昵称为“访客”，问候语为“你好，访客”，模板直接读取与 mapState 显示一致。
- 在输入框改草稿但未点保存时，页面上的昵称和问候语保持不变（草稿只在组件 data）。
- 点击“保存到 store”后三处昵称同步更新为输入内容，问候语同步变为“你好，新昵称”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么在输入框修改 `draft` 时，页面上的 store 昵称和问候语不会跟着变？
- [U2] 为什么点击保存后，`mapState` 显示的昵称、`mapGetters` 的问候语和模板直接读取的 `$store.state.nickname` 会同时更新？
- [U3] 为什么“保存到 store”要通过 `commit('SET_NICKNAME', ...)` 而不是在 `save` 里直接写 `this.$store.state.nickname = this.draft`？
