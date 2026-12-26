# 验收单：script-setup-macros

- 练习：`vue3-recitation/stages/01-setup/03-script-setup-macros`
- 知识卡：VUE3R-1.2 script setup
- 验收版本：1

## 必过项

- [B1] 子组件标题显示传入的 `title` “背诵卡”；`title` 由 `defineProps` 声明为必填的 `String`，`props` 占位已替换为 `defineProps` 的返回值。
- [B2] 页面加载时默认 v-model 输入框显示“默认模型”、step 输入框显示 1，`defineModel` 的默认值可观察，父组件没有固定覆盖默认值；修改默认 v-model 输入框后父组件 `model` 同步变化，修改 step 输入框后父组件 `step` 同步变化。
- [B3] 点击“count +1 并触发 change”后子组件计数加 1，父组件事件日志收到对应值；`change` 事件由 `defineEmits` 声明，占位 `emit` 已替换。
- [B4] 点击“调用子组件 reset”后子组件 count 归零，父组件日志显示调用成功；`reset` 通过 `defineExpose` 暴露给父组件模板 ref。
- [B5] 子组件用 `defineOptions` 把组件名声明为 `ReciteMacroCard`，页面通过 `$options.name` 显示的组件名为 `ReciteMacroCard`（未设置时由 `$options.__name` 显示文件名推断的 MacroChild）；并使用了 `defineOptions`、`defineProps`、`defineEmits`、`defineModel`、`defineExpose` 五个编译宏的对应选项；这些宏都由编译器处理，没有从 `vue` 手动 import。
- [C1] 只修改 `src/MacroChild.vue` 中 `TODO 1`～`TODO 6` 的代码与占位替换；保留普通 `<script>` 导出、父组件 `src/App.vue` 的绑定和模板，不改入口和样式，不引入额外依赖。

## 理解题

- [U1] script setup 与普通 setup() 的能力和写法有什么异同？
  - 关键点：两者能力相同，只是写法不同；script setup 的代码编译进 setup，不需要 return，顶层 await 会变成异步 setup 并需要 Suspense，组件默认封闭。
- [U2] defineProps、defineEmits 这些宏为什么不需要 import？
  - 关键点：它们是编译宏，在 script setup 顶层直接调用，编译器会识别并处理，不需要 import。
- [U3] 为什么父组件通过模板 ref 调用 script setup 子组件的方法时，子组件要写 defineExpose？
  - 关键点：script setup 组件默认封闭，模板 ref 得到的实例只能访问 defineExpose 暴露的成员。
- [U4] script setup 可以和普通 script 共存吗？普通 script 通常用来写什么？顶层 await 会带来什么变化，需要什么配合？
  - 关键点：可以共存，一个组件最多一个 script setup，普通 script 用来写 ES 模块导出（export const、export function、export default，其中 export default 导出的对象作为组件选项）；script setup 顶层 await 会变成异步 setup，需要 Suspense。
- [U5] script setup 组件的组件名如何推断？index.vue 会怎样？defineOptions 从哪个版本起可用、常见用途有哪些？Vue 3.3 之前怎么声明组件选项？
  - 关键点：组件名默认由文件名推断，index.vue 会取目录名或退化成 Index；Vue 3.3 起可用 defineOptions 声明任意组件选项，name 最常用，覆盖推断名，供 DevTools、递归自引用和 KeepAlive 过滤使用；Vue 3.3 前可在普通 script 的 export default 中声明。
- [U6] 一个组件最多可以写几个 script setup？script setup 每个组件实例执行几次？顶层导入的组件在模板中怎么使用？
  - 关键点：一个组件最多一个 script setup；script setup 每个组件实例执行一次；顶层导入的组件会直接暴露给模板使用，不需要注册 components，也不需要写 return。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
