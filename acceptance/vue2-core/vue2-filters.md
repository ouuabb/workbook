# 验收单：vue2-filters

- 练习：`vue2-core/stages/09-mixins-filters-plugins/53-vue2-filters`
- 知识卡：VUE2-9.3 过滤器 filters
- 验收版本：1

## 必过项

- [B1] 初始页面“耗时”显示 `1.50 s`，“大小”显示 `2.0 KB`。
- [B2] 点击“换一条数据”后依次显示：第二条 `500 ms`、`512 B`；第三条耗时 `—`、大小 `1024.0 KB`；再点击回到第一条。
- [C1] 只在 `src/filters/format.js` 中实现 `formatDuration`、`formatBytes` 并按 README 规则用 `Vue.filter` 全局注册，同时在 `src/App.vue` 的 TODO 处用管道语法 `{{ record.duration | formatDuration }}`、`{{ record.size | formatBytes }}` 输出；不改 `src/main.js`、数据与切换逻辑、样式。

## 理解题

- [U1] 为什么过滤器不能写在 `v-model` 里？
  - 关键点：`v-model` 是双向绑定语法糖，负责读取和写回数据；过滤器只用于插值/绑定表达式的显示转换，不能用于 `v-model`；需要转换时应使用 `computed`、方法或自定义组件处理输入输出。
- [U2] 从 Vue 2 迁移到 Vue 3 时，过滤器应该改成什么？
  - 关键点：Vue 3 移除了 `filters` 选项和管道过滤器语法；应改为在模板中直接调用 `computed`/方法，或挂到 `app.config.globalProperties` 上的全局方法，再在模板里当普通函数调用。

## 不检查

- 页面布局、配色、字体、按钮和原始数据展示样式。
- 规则之外的单位换算（如 MB、GB）和非法值文案的额外变体。
