# 验收单：v3-to-ref

- 练习：`vue3-core/stages/02-reactivity/20-v3-to-ref`
- 知识卡：VUE3-2.3.2 toRef 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始 `draft.name：未命名`，输入框中也是 `未命名`。
- [B2] 在输入框输入文字时，页面上的 `draft.name` 同步变化。
- [B3] 输入空白后点击“规范化名称”，输入框和 `draft.name` 都变回 `未命名`。
- [C1] 把占位的 `ref('未命名')` 改成 `const name = toRef(draft, 'name')`，`normalize` 中执行 `name.value = name.value.trim() || '未命名'`，保留 `v-model="name"` 与 `draft.name` 的显示不变。

## 理解题

- [U1] `toRef` 会不会复制一份值？
  - 关键点：不会复制；它返回一个与源对象属性双向同步的 ref，读写通过 `getter`/`setter` 转发到源属性。
- [U2] 为什么输入框和 `draft.name` 能保持同步？
  - 关键点：`v-model` 读写 `name`，`toRef` 把读写转发到 `draft.name`，`draft` 是 `reactive` 代理，属性变化触发页面更新。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的 `toRefs`、校验逻辑或额外依赖。
