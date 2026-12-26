# 验收单：provide-inject

- 练习：`vue3-recitation/stages/07-components/17-provide-inject`
- 知识卡：VUE3R-7.4 provide/inject
- 验收版本：1

## 必过项

- [B1] App 提供 `theme`、`readonly(site)` 和 `source`；ParentPanel 用 `sourceText.value` 覆盖同名 `source` 为“来自 ParentPanel”；DeepChild 读到覆盖后的 source。
- [B2] DeepChild 用 `inject` 读取 `theme`、`site`、`source`，并用 `inject('missing', '默认值')` 得到默认值。
- [B3] 点击 DeepChild 的“改成紫色”后 App 与 DeepChild 的 `theme.color` 都变为紫色；再点 App 的“App 切换主题”两边同步切换，说明注入的 reactive 对象共享且可响应。
- [B4] 点击 DeepChild 的“尝试写 site.name”后页面显示“写入被拒绝，站点名仍为「当前站点名」”，控制台出现 readonly 警告，App 与 DeepChild 的站点名保持不变；而点击 App 的“切换站点名”后 DeepChild 的站点名同步更新，说明 `readonly` 阻止后代写入但没有切断源对象的响应式更新。
- [B5] 点击 ParentPanel 的“切换 ParentPanel 的 source 源值”后 ParentPanel 的 source 源值变化，但 DeepChild 注入的 source 字符串保持初始“来自 ParentPanel”，说明提供普通字符串时后代不会响应更新。
- [C1] 只修改 `src/App.vue`、`src/ParentPanel.vue`、`src/DeepChild.vue` 中 `TODO` 标记的代码范围；保留模板、只读验证按钮和其他演示控件，不引入额外依赖。

## 理解题

- [U1] provide/inject 的作用范围是什么？兄弟组件和父级能注入到吗？应在什么时机调用？
  - 关键点：作用范围是当前组件子树；兄弟组件和父级注入不到，provide/inject 在 setup 同步阶段调用。
- [U2] provide 一个普通字符串，后代能响应更新吗？怎样让共享数据响应式且只读？
  - 关键点：provide 本身不会把普通值变成响应式；提供 reactive 对象、ref 或 computed，后代读取字段或 .value 才建立依赖；再包一层 readonly 可以让后代只读，后代写入会被拒绝并警告。
- [U3] mitt 的 emit 一次能传多个参数吗？事件没有监听者会怎样？mitt 会保存事件状态吗？组件卸载时怎么 off？
  - 关键点：emit 一次只传一个载荷，多个字段包成对象；mitt 不保存状态，事件发出时没有监听者就丢失；组件卸载时必须用注册时的同一函数引用调用 off 移除回调。
- [U4] provide/inject 的 key 可以用什么类型？同一 key 在多个祖先提供时后代读到哪个？没有 provider 时怎么办？
  - 关键点：key 可用字符串或 Symbol；同一 key 后提供的会覆盖先提供的，后代读到离自己最近的祖先提供的值；没有对应 provider 时 inject 可返回第二个参数指定的默认值。
- [U5] `$refs` 和 `$parent` 能直接拿到什么？为什么不适合作为常规数据流？父子两层、多层共享依赖和全局状态分别适合什么方案？
  - 关键点：`$refs` 和 `$parent` 直接拿组件实例，绕过 props 和 emit 的显式数据流，依赖组件树结构，重构时容易失效；Vue 3 更推荐模板 ref 加 defineExpose 暴露方法，持续数据同步仍走 props 与事件；父子两层优先 props 和 emit，多层共享依赖用 provide/inject，全局状态用状态库。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
