# 验收单：props-flow

- 练习：`vue3-recitation/stages/07-components/14-props-flow`
- 知识卡：VUE3R-7.1 props
- 验收版本：1

## 必过项

- [B1] `ProfileCard.vue` 通过 `defineProps` 声明 `name`（String，required，带 validator）、`count`（Number 默认 1）、`tags`（Array 默认工厂函数返回 `['Vue']`）、`nickname`（String 默认 `'默认昵称'`）、`enabled`（Boolean 默认 `true`）、`multiWord`（String，父级用 kebab-case 的 `multi-word-prop` 传入）、`onProfileReady`（Function 默认 `null`）；初始页面不报错，`count` 显示 1、`enabled` 显示 true、`nickname` 显示“null（默认值未触发）”、`multiWord` 显示“来自父级的 kebab-case”，tags 只有 Vue。
- [B2] 点击“显示不传 tags 的实例”后出现第二个 `ProfileCard` 实例，父级没有传 `tags`，其 `tagSummary` 显示 Vue，说明数组默认工厂被触发；该实例的 count 显示 1、enabled 显示 true、nickname 显示“默认昵称”、multiWord 显示“多词 prop 默认值”。点击“隐藏不传 tags 的实例”后第二个实例收起。
- [B3] 点击“父组件改名”后 `props.name` 和 `toRefs` 得到的 `nameRef` 变为小王，解构出的 `name` 快照保持初始值小林。
- [B4] 点击“直接 push 标签（反模式）”后子组件与父组件的标签都出现“新标签”，说明对象/数组内部字段可被修改并影响父级；点击“请求父级追加标签”后父组件通过 `add-tag` 事件追加“事件标签”，子组件随之更新。
- [B5] 点击“请求改名”后子组件触发 `rename` 事件，父组件修改自己的 `user.name`，子组件 `props.name` 与 `nameRef` 随之更新，解构快照保持小林。
- [B6] 点击“改成单字名（触发 validator 警告）”后单字名仍会传入并渲染，`name` 的 validator 在开发环境只产生警告，不阻止渲染；tagSummary 由 computed 派生并随 `tags` 更新。
- [B7] 点击子组件“通知父组件已就绪”按钮后，子组件调用父级传入的 `onProfileReady` 函数 prop 并携带当前 `props.name` 与 `props.tags`，父组件“函数 prop 收到子组件数据”显示收到的数据（初始主实例为“小林（Vue）”），日志记录收到函数 prop 数据；先点击“父组件改名”再通知，显示当前 `props.name` 小王而不是解构快照小林。
- [C1] 只修改 `src/ProfileCard.vue` 中 `TODO` 标记的代码范围（TODO 1–8）；保留父组件 `src/App.vue`、模板和入口，不引入额外依赖。

## 理解题

- [U1] props 的单向数据流是什么？子组件想修改父组件传入的值应该怎么做？
  - 关键点：父组件数据变化会自动传给子组件；子组件不直接改 props，而是 emit 事件通知父组件修改自己的数据，再把新值传回来。
- [U2] 解构 props 会发生什么？怎样保持响应式？
  - 关键点：解构得到当前值快照，后续父级更新不会同步；保持响应用 props.xxx 读取，或用 toRefs(props) 解构。
- [U3] 数组和对象默认值为什么必须写成工厂函数？required 为 true 会阻止渲染吗？
  - 关键点：直接写 [] 或 {} 会让所有子组件共用同一个数组或对象，工厂函数每次调用生成新值；required 只在开发环境警告，不会阻止渲染，也不是安全校验。
- [U4] defineProps 的运行时声明和类型声明怎么选择？类型声明用什么泛型和辅助函数？type、required、validator 在运行时起什么作用？default 在什么情况下生效？Boolean 类型的 prop 不传时得到什么值？
  - 关键点：运行时声明用对象写 type、required、default、validator；类型声明用泛型 `defineProps<{ ... }>()`，需要默认值时搭配 `withDefaults`，两种写法二选一；type、required、validator 只在开发环境提示，不是安全校验；default 只在 prop 为 undefined 时生效，显式传 null 不会触发；Boolean 类型不传时按 false 处理，default 为 true 时不传会得到 true；默认值本身不是响应式数据，派生值用 computed。
- [U5] 直接修改 props 对象或数组的内部字段有什么后果？为什么推荐用事件让父组件修改？
  - 关键点：props 只读，直接修改会在开发环境警告且不会写回父级；对象和数组内部字段仍可被修改，但会污染父级状态；推荐子组件 emit 事件，由父组件修改自己的数据后再传回。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
