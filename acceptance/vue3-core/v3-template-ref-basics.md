# 验收单：v3-template-ref-basics

- 练习：`vue3-core/stages/06-template-ref/45-v3-template-ref-basics`
- 知识卡：VUE3-6.1.1 模板 ref 是什么
- 验收版本：1

## 必过项

- [B1] 页面首次渲染后输入框已自动获得焦点，状态文案从“尚未聚焦”变为“已聚焦”。
- [B2] 点击“聚焦输入框”后光标再次进入输入框。
- [B3] 页面中“setup 顶层读取 inputEl.value 的结果”显示 null。
- [C1] 保留 `const inputEl = ref(null)` 和模板上的 `ref="inputEl"`；只在 `src/App.vue` 的 TODO 中通过 `inputEl.value?.focus()` 完成自动聚焦与按钮聚焦，不改用 `document` 查询或其他选择器。

## 理解题

- [U1] 为什么在 `setup` 顶层读取 `inputEl.value` 得到 `null`，而在 `onMounted` 之后能拿到真实输入框？
  - 关键点：`setup` 顶层执行时模板尚未渲染，ref 还是初始值 `null`；挂载后 Vue 才把真实 DOM 元素赋给同名模板 ref。
- [U2] 模板上的 `ref="inputEl"` 与脚本里的 `inputEl` 是如何对应的？
  - 关键点：模板 ref 名称与脚本中同名 ref 变量绑定；元素挂载后该 ref 的 `.value` 指向真实 DOM 元素。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的手动 `autofocus` 属性或其他 DOM 操作方式。
