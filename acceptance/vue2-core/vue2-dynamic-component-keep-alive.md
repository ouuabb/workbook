# 验收单：vue2-dynamic-component-keep-alive

- 练习：`vue2-core/stages/08-slots-dynamic/49-vue2-dynamic-component-keep-alive`
- 知识卡：VUE2-8.4 动态组件与 keep-alive
- 验收版本：1

## 必过项

- [B1] 初始页面显示“通用设置”和“站点名称”输入框，不再显示“动态组件待实现”占位文案。
- [B2] 在“站点名称”输入框输入文字后，点击“数据”切到“数据设置”，再点击“通用”切回，输入框里的文字仍然保留；两个设置页切换时各自激活次数增加。
- [B3] 被缓存的设置页切回时不会重新挂载丢失输入状态；浏览器控制台没有 `Unknown custom element` 或 `include` 不匹配相关警告。
- [C1] 只在 `src/App.vue` 的模板占位处替换为 `<keep-alive :include="['GeneralSettings', 'DataSettings']">` 包裹 `<component :is="current" />`；保留现有 `import`、`components` 注册和 tab 切换逻辑，不改 `src/components/` 下的两个设置组件。

## 理解题

- [U1] `keep-alive` 的 `include` 按组件的什么字段匹配？为什么这里写 `['GeneralSettings', 'DataSettings']`？
  - 关键点：`include` 按组件的 `name` 选项匹配；两个设置组件的 `name` 分别是 `GeneralSettings` 和 `DataSettings`，名称匹配才进入缓存，不匹配则不会被缓存。
- [U2] 为什么切回设置页时触发的是 `activated` 而不是重新 `mounted`，输入内容为什么还在？
  - 关键点：`keep-alive` 缓存组件实例而不是销毁重建；切走时停用（`deactivated`），切回时激活（`activated`）并保留同一个实例及其 data，所以输入框的 `v-model` 数据还在。

## 不检查

- 页面布局、配色、字体、标签按钮和表单样式。
- 激活次数的初始具体数值，只要求每次切回递增。
