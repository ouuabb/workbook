# 阶段 1 · 应用外壳与主题

这一阶段先把页面骨架立起来。打开 `src/App.vue` 和本目录的三个文件，不急着改业务数据。

## 文件

- `src/App.vue`：根组件，组合下面的阶段文件。
- `src/stages/01-shell/LegacyStatus.vue`：Options API 的 `setup()`，和 `<script setup>` 并存。
- `src/stages/01-shell/ThemeToggle.vue`：主题按钮。
- `src/stages/01-shell/useTheme.js`：`provide/inject` 的主题实现。

## 任务

1. 指出 `App.vue` 里哪些顶层变量直接进入了模板。
2. 把 `LegacyStatus.vue` 改成 `<script setup>`，保持显示一致。
3. 让 `ThemeToggle.vue` 通过 `inject` 修改根组件提供的主题。
4. 在 `App.vue` 的页脚找到 `LegacyStatus`，确认它仍然渲染。

## 完成标志

页面能正常打开，主题按钮能切换，控制台没有导入错误。

## 对应知识点

`setup`、`<script setup>`、`provide/inject`。
