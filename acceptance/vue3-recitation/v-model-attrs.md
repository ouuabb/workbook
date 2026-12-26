# 验收单：v-model-attrs

- 练习：`vue3-recitation/stages/07-components/16-v-model-attrs`
- 知识卡：VUE3R-7.3 v-model 与 $attrs
- 验收版本：1

## 必过项

- [B1] `ModelChild.vue` 用 `defineModel()` 声明默认模型、用带 `{ type: String, default: '', get, set }` 的 `defineModel('label', ...)` 声明具名模型并解构出 `labelModifiers`；初始子组件 label 输入框显示 `PROPS`、父组件 label 显示 `props`（由 `get` 读取 `.upper` 修饰符转成大写），修改 title 输入框会同步到父组件。
- [B2] `labelModifiers` 来自具名 `defineModel` 的修饰符；`get` 和 `set` 都读取 `labelModifiers.upper`（或等价的 modifiers 判断）后再决定是否转大写，没有无条件 `toUpperCase()` 硬编码。在 label 输入框输入 abc 后，因父级使用 `v-model:label.upper`，子组件和父组件都显示大写 ABC；去掉 `.upper` 后不应强制转大写。
- [B3] `defineOptions({ inheritAttrs: false })` 存在，根元素通过 `v-bind="$attrs"` 手动绑定，父级的 `outer-class`、红色样式和 `data-note` 仍出现在子组件根元素上。
- [B4] `useAttrs` 获取同一个 `$attrs` 对象；点击“切换备注”后子组件显示的 `data-note` 跟随父级更新。
- [C1] 只修改 `src/ModelChild.vue` 中 `TODO` 标记的代码范围（包括模板根元素上的 `v-bind="$attrs"`）；保留父组件 `src/App.vue`、入口，不引入额外依赖。

## 理解题

- [U1] v-model 默认对应哪两个东西？子组件不写 defineModel 时怎么实现？
  - 关键点：默认对应 modelValue prop 和 update:modelValue 事件；子组件通过 props 接收 modelValue，值变化时 emit update:modelValue 新值。
- [U2] $attrs 收集什么？inheritAttrs: false 会清空 $attrs 吗？
  - 关键点：$attrs 收集父级传下来但没有声明成 prop 的属性和事件监听器，包含 class 和 style；inheritAttrs: false 只关闭自动落点，$attrs 内容仍在，可用 v-bind="$attrs" 手动绑定。
- [U3] 为什么把 $attrs 放进 computed 或 watch 收集不到依赖？
  - 关键点：$attrs 不是响应式对象，模板里读取能跟随父级更新，但 computed/watch 无法收集依赖；需要响应式时把字段声明成 prop 再监听。
- [U4] 组件有多个根节点时，父级传入的属性和事件会自动落到哪里？需要怎样处理？
  - 关键点：多根组件不会自动透传，父级属性和事件不会自动落到某个根元素；需要声明 props 或用 `v-bind="$attrs"` 手动绑定，并配合 `inheritAttrs: false` 控制落点。
- [U5] defineModel 的 `{ get, set }` 和修饰符是什么关系？不传名称与传入名称时修饰符 prop 分别叫什么？
  - 关键点：defineModel 返回的 ref 支持 get/set 选项，get 负责读取转换、set 负责写入前转换或规范化；修饰符从返回数组的第二项解构，默认模型的修饰符 prop 是 modelModifiers，具名模型的修饰符 prop 是“名称 + Modifiers”（如 labelModifiers），get/set 应读取它决定处理方式。
- [U6] defineModel 的第二个参数可以传哪些内容？对象或数组默认值为什么要写成工厂函数？
  - 关键点：defineModel 的第二个参数可以传 prop 选项（如 type、default、required、validator）、{ get, set }，也可以同时传两类选项；对象、数组的默认值要写成返回新对象或新数组的工厂函数，使每次调用生成独立默认值，避免多个组件实例共用同一个引用。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
