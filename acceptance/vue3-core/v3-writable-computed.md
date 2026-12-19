# 验收单：v3-writable-computed

- 练习：`vue3-core/stages/03-computed/26-v3-writable-computed`
- 知识卡：VUE3-3.1.4 可写 computed 的 get 与 set
- 验收版本：1

## 必过项

- [B1] 页面初始显示“超时 1000 ms”，输入框里的值为 1。
- [B2] 在输入框输入 5 后页面显示“超时 5000 ms”；输入 0、清空或输入非法值时显示“不设超时”，且 `timeoutMs` 回到 0。
- [C1] `get` 返回 `Math.round(timeoutMs.value / 1000)`；`set` 把输入转为 `Number`，有限且 `>= 0` 时执行 `timeoutMs.value = num * 1000`，否则执行 `timeoutMs.value = 0`；保留模板里的 `v-model.number="timeoutSeconds"`，不绕过 computed 直接写输入框。

## 理解题

- [U1] `timeoutSeconds` 的 `get` 和 `set` 分别在什么时候执行？
  - 关键点：读取 `timeoutSeconds`（模板显示输入框值）时执行 `get`；写入它的值（`v-model.number` 回写输入）时执行 `set`。
- [U2] 为什么 `set` 必须把结果写回源状态 `timeoutMs.value`？
  - 关键点：computed 没有独立可写存储，`set` 只负责把写入转换成对源状态的修改；必须写回 `timeoutMs`，页面显示和后续 `get` 才能保持一致。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的持久化、单位扩展或额外依赖。
