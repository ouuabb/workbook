# 验收单：v3-computed-basics

- 练习：`vue3-core/stages/03-computed/23-v3-computed-basics`
- 知识卡：VUE3-3.1.1 computed 是什么
- 验收版本：1

## 必过项

- [B1] 初始为 `GET` 时徽章文字是 `GET`、颜色为绿色（`green`）。
- [B2] 切换到 `POST` 时文字为 `POST`、颜色为橙色（`orange`）；切换到 `DELETE` 时文字为 `DELETE`、颜色为红色（`red`）。
- [C1] 用 `computed` 派生 `tone`（`GET` 返回 `green`，`POST` 返回 `orange`，其余返回 `red`）和 `label`（把 `method` 转为大写），返回 `method`、`tone`、`label`，模板直接读取 `tone` 和 `label` 不加括号，不手工给派生值赋值。

## 理解题

- [U1] 为什么模板里写 `tone` 而不是 `tone()`？
  - 关键点：`computed` 返回的是 ref（计算属性对象），在模板中自动解包取 `.value`；它不是函数，加括号调用会报错。
- [U2] `tone` 和 `label` 如何随 `method` 自动变化？
  - 关键点：getter 内读取 `method.value` 收集依赖；`method` 变化使 computed 失效，模板读取时重新计算并更新。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
