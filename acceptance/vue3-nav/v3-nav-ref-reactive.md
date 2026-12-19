# 验收单：v3-nav-ref-reactive

- 练习：`vue3-nav/stages/02-reactivity/05-v3-nav-ref-reactive`
- 知识卡：VUE3-2.3 ref 与 reactive：选型与互相转换
- 验收版本：1

## 必过项

- [B1] 在名字输入框输入 `Ada`，预览显示 `Ada`。
- [B2] 点击“更新预览”后城市显示 `杭州`，名字仍为 `Ada`。
- [C1] 使用 `reactive` 定义 `profile`，用 `toRefs` 解构后通过 ref 读写。

## 理解题

- [U1] `toRefs` 与直接解构 reactive 的区别是什么？
  - 关键点：直接解构得到普通值，与原对象断开；`toRefs` 返回每个属性的 ref，读写 `.value` 与原对象双向保持响应。
- [U2] ref 与 reactive 的选型依据是什么？
  - 关键点：单个值或需要整体替换时用 ref；字段固定、按属性更新时用 reactive；跨函数传递响应式引用用 ref。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
