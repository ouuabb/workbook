# 验收单：v3-event-name-case

- 练习：`vue3-core/stages/07-component-communication/57-v3-event-name-case`
- 知识卡：VUE3-7.2.3 事件名与 v-on 的大小写
- 验收版本：1

## 必过项

- [B1] 点击第一个“保存草稿”后，状态变为“已保存”。
- [B2] 点击错误对照实例的“保存草稿”后，对照监听结果保持初始的“对照监听还没有触发”，不会变成“收到了（不应该发生）”。
- [C1] 保持 `src/components/DraftEditor.vue` 中声明并 emit 的事件名为 `saveDraft`；不改 `src/App.vue` 中两个实例既有的 `@save-draft` 与故意写错的 `@savedraft` 对照监听，不通过改事件名来迁就错误监听。

## 理解题

- [U1] 为什么脚本里 `emit('saveDraft')` 在模板里写成 `@save-draft` 能收到，而 `@savedraft` 收不到？
  - 关键点：模板监听名按 kebab-case 与脚本 camelCase 事件名对应；`@savedraft` 与 `saveDraft` 不匹配，找不到对应事件。
- [U2] 模板里监听事件为什么推荐使用 kebab-case？
  - 关键点：HTML/DOM 模板中属性名大小写不敏感且常被转为小写；kebab-case 能稳定对应 camelCase 事件名，避免大小写失效。

## 不检查

- 页面布局、配色、字体、卡片和按钮样式。
- 练习没有要求的其他事件名、修饰符或额外提示文案。
