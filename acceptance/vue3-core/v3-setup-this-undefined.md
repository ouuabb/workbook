# 验收单：v3-setup-this-undefined

- 练习：`vue3-core/stages/01-setup/03-v3-setup-this-undefined`
- 知识卡：VUE3-1.1.3 setup 里的 this 为什么是 undefined
- 验收版本：2

## 必过项

- [B1] 页面显示 `typeof this` 为 `undefined`。
- [B2] 点击“加 1”后页面显示的 `count` 递增，控制台没有 `Cannot read properties of undefined` 报错。
- [C1] 在 `setup(props, { emit })` 中用 `ref(0)` 创建 `count`，`add` 中执行 `count.value += 1` 并调用 `emit('change', count.value)`，返回 `thisType`、`count`、`add`，不使用 `this.$emit` 或 `this.$refs`。

## 理解题

- [U1] 为什么 `setup` 里的 `this` 是 `undefined`？
  - 关键点：`setup` 以普通函数方式调用，没有把 `this` 绑定到组件实例；单文件组件编译后的代码处于严格模式，普通调用下的 `this` 保持 `undefined`，不指向全局对象；此时组件对外实例尚未建立。
- [U2] `setup` 里拿不到 `this.$emit` 时，应该从哪里拿到 `emit`？
  - 关键点：从 `setup` 的第二个参数解构 `emit`；`this` 为 `undefined` 无法访问实例方法。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `change` 事件监听、额外状态或重构。
