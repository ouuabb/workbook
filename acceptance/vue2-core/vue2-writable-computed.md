# 验收单：vue2-writable-computed

- 练习：`vue2-core/stages/03-computed-watch/15-vue2-writable-computed`
- 知识卡：VUE2-3.4 可写 computed（getter/setter）
- 验收版本：1

## 必过项

- [B1] 初始 `storeTheme` 为 `light`、`storeTimeout` 为 `30000`，下拉框与输入框显示与之一致；切换主题下拉框后 `storeTheme` 在 `light` / `dark` 间变化并与选择同步。
- [B2] 在超时输入框输入 `5000` 后 `storeTimeout` 变为数字 `5000`，`timeoutType` 显示 `number`；清空输入框后 `storeTimeout` 变为 `0`，类型仍为 `number`。
- [B3] 修改主题和超时值的过程中页面没有递归赋值导致的报错或卡死，每次修改都能同时更新对应 `store` 值与 `v-model` 显示。

- [C1] 在 `src/App.vue` 中给 `theme` 的 `set` 写入 `this.storeTheme = value`，给 `timeout` 的 `set` 写入 `this.storeTimeout = Number(value) || 0`；`set` 内不得写 `this.theme = value` 或 `this.timeout = value` 这类自赋值；保留 `get` 读取逻辑与 `timeoutType`，不改 `data` 初值，不引入额外依赖。

## 理解题

- [U1] 为什么 `theme` 的 `set` 里不能写 `this.theme = value`，而必须写 `this.storeTheme = value`？
  - 关键点：`theme` 是计算属性，给 `this.theme` 赋值会再次触发它自己的 setter，形成无限递归直至栈溢出；计算属性本身不存值，必须把新值写回它依赖的后备数据 `storeTheme`，再由 getter 读出来。
- [U2] 可写计算属性的 `get` 和 `set` 分别在什么时候被调用？
  - 关键点：读取 `theme` / `timeout` 时调用 `get`，返回对应的 `store` 值供模板或 `v-model` 使用；`v-model` 把新值写回 `theme` / `timeout` 时调用 `set`；`set` 更新后备数据后，`get` 和视图随之反映新值。
- [U3] `timeout` 的 setter 为什么写成 `this.storeTimeout = Number(value) || 0`？
  - 关键点：输入框清空或得到非法值时 `Number(value)` 可能是 `0` 或 `NaN`；`|| 0` 兜底把结果归为数字 `0`，避免出现 `NaN` 或保留旧值；有效数字正常转换，保证 `storeTimeout` 始终是数字。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的表单项校验提示、持久化、组件拆分或额外依赖。
