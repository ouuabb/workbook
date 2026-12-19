# 验收单：v3-define-props-runtime

- 练习：`vue3-core/stages/07-component-communication/51-v3-define-props-runtime`
- 知识卡：VUE3-7.1.2 defineProps 的运行时声明
- 验收版本：1

## 必过项

- [B1] 页面初始显示 title“订阅设置”、tone“default”和两行 rows（“通知设置”“隐私设置”）；tone 为合法值时控制台没有 props 校验警告。
- [B2] 点击切换按钮把 tone 改成 `danger` 后，页面仍正常渲染并显示 `danger`，控制台出现 validator 警告；切回 `default` 后新的渲染不再产生警告。
- [B3] 在子组件未收到 rows 时显示“rows 为空。”，不因缺少 rows 而报错。
- [C1] 在 `src/components/InfoPanel.vue` 中用对象写法声明 `defineProps`：`title` 为 required 的 String，`tone` 默认 `'default'` 且 validator 只允许 `['default', 'accent']`，`rows` 为 Array 且默认值写成工厂函数 `() => []`；不改 `src/App.vue` 的切换与传参。

## 理解题

- [U1] 为什么 `rows` 的默认值必须写成工厂函数 `() => []`，而不能直接写 `[]`？
  - 关键点：对象/数组默认值若直接写值，多个组件实例会共享同一个引用并相互污染；工厂函数为每个实例创建独立的新数组。
- [U2] `tone` 传入 `danger` 时 validator 返回 false，为什么页面仍能渲染且不中断？
  - 关键点：运行时校验只在开发环境产生警告，不阻止 props 赋值、渲染或组件继续工作。

## 不检查

- 页面布局、配色、字体、列表和按钮样式。
- 练习没有要求的其他校验规则、警告文案或额外 props。
