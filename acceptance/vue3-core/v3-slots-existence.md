# 验收单：v3-slots-existence

- 练习：`vue3-core/stages/08-slots/71-v3-slots-existence`
- 知识卡：VUE3-8.1.4 $slots 判断插槽是否存在
- 验收版本：1

## 必过项

- [B1] 两个开关都打开时，`.actions` 容器与 `.footer` 容器及其中“操作按钮”“这是 footer 插槽内容。”都显示。
- [B2] 关闭 actions 开关后，`.actions` 外层容器从 DOM 中完全消失（不是只清空内容）；关闭 footer 开关后，`.footer` 外层容器同样完全消失。
- [B3] 再次打开对应开关后，外层容器和内容重新出现。
- [C1] 在 `src/components/CardBox.vue` 模板中给 actions 外层容器加 `v-if="$slots.actions"`、给 footer 外层容器加 `v-if="$slots.footer"`；不改 `src/App.vue` 中切换开关的按钮与传插槽逻辑。

## 理解题

- [U1] `$slots.actions` 在什么时候为真、什么时候为假？
  - 关键点：父组件实际向 `actions` 插槽提供了内容时为真；未提供（没写对应插槽内容或 `v-if` 未渲染）时为假。
- [U2] 为什么用 `v-if` 控制外层容器，而不是只用 CSS 隐藏或只控制插槽内容？
  - 关键点：未传插槽时不渲染外层容器，避免留下空壳元素和其样式/布局占位；CSS 隐藏仍保留 DOM，内容为空也会留下容器。

## 不检查

- 页面布局、配色、字体、容器和按钮样式。
- 练习没有要求的默认插槽条件判断或额外插槽。
