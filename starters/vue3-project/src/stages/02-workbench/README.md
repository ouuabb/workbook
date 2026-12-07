# 阶段 02-workbench · 请求工作台

> 参考版：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。

## 先读

- `HomeView.vue`
- `useRequestRunner.js`
- `ResponsePanel.vue`
- `AppInput.vue`
- `KeyValueEditor.vue`

## 关键知识点

- ref / reactive
- toRefs
- computed
- watch / watchEffect
- 生命周期
- 模板 ref
- v-model / $attrs
- props / emits
- 具名插槽

## 本阶段必须完成

- [ ] 补完请求草稿与字段绑定
- [ ] 实现发送、取消与耗时
- [ ] 实现响应展示与保存入口

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。
