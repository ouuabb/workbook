# 验收单：setup-store-basics

- 练习：`pinia/stages/02-setup-store/03-setup-store-basics`
- 知识卡：PINIA-2.1 Setup Store 怎么写
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，double：0。
- [B2] 点击“加一”后显示 count：1，double：2；随后点击“减一”回到 count：0，double：0。
- [B3] 点击“重置”后 count 与 double 都回到 0，即使此前已多次加一。
- [C1] 只在 `src/stores/counter.js` 补全 Setup Store：在 `defineStore('counter', () => { ... })` 中用 `ref` 定义 count、用 `computed` 定义 double，并返回 count、double、increment、decrement、reset；不修改 `src/App.vue`，不引入额外依赖。

## 理解题

- [U1] 为什么 Setup Store 里 `count` 用 `ref(0)`、`double` 用 `computed`，而不是两个普通变量？
  - 关键点：ref 建立响应式 state，computed 由 count 派生 double；count 变化时 double 自动重算；普通变量既不响应也无法自动同步。
- [U2] 为什么 setup 函数的返回对象里必须包含 `increment` 等函数，页面上的 `store.increment?.()` 才能调用？
  - 关键点：Setup Store 把返回的 ref 映射为 state、computed 映射为 getter、函数映射为 action；未返回的成员不会挂到 store 上；缺少时点击按钮不会产生效果。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的 `$reset`、持久化或额外 store。
