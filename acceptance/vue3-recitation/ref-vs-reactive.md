# 验收单：ref-vs-reactive

- 练习：`vue3-recitation/stages/02-reactivity/06-ref-vs-reactive`
- 知识卡：VUE3R-2.3 ref 与 reactive
- 验收版本：2

## 必过项

- [B1] 页面加载时 user 显示小林 / 杭州，`form.count` 为 0，`form.note` 为“原值”；`count` 与 `note` 初始显示明显占位“待实现”，完成 TODO 1、2 后 `count` 显示 0、`note` 显示“原值”。
- [B2] 点击“整体替换 user”后 user 显示新用户 / 上海。
- [B3] 点击“count +1”后 `form.count` 和 `count` 同时加 1；点击“修改 note”后 `form.note` 和 `note` 同时变为“已同步”。
- [B4] `replaceUser` 通过 `user.value = { ... }` 整体替换；`count` 由 `toRef(form, 'count')` 得到，`note` 由 `toRefs(form)` 解构得到，`ref('待实现')` 占位已替换，初始占位不能直接满足“0 / 原值”的显示。
- [B5] 点击“改 plain.count”后页面上的 `plain.count` 和 `plainCount` 仍显示旧值（不触发重新渲染）；再点击“刷新显示”后两者显示同步后的新值，刷新次数增加。说明普通对象源下 toRef 仍与属性同步，但读写不收集依赖、不触发更新。
- [C1] 只修改 `src/App.vue` 的 `TODO 1`～`TODO 5` 所在声明与函数；保留模板、入口、样式以及预置的普通对象 toRef 演示代码，不引入额外依赖。

## 理解题

- [U1] 什么时候用 ref，什么时候用 reactive？
  - 关键点：ref 可以保存任意值，整体替换对象时用 ref；reactive 适合直接读写引用类型对象的属性。
- [U2] toRef(obj, key) 在 obj 是 reactive 对象和普通对象时表现有什么不同？
  - 关键点：两种情况下 `.value` 都直接读写 `obj[key]` 且保持同步；源是 reactive 对象时读取收集依赖、写入触发更新，源是普通对象时读写只停留在普通数据层面，不收集依赖也不触发更新。
- [U3] 源对象整体替换后，之前得到的 toRef 和 toRefs 指向哪里？
  - 关键点：旧 ref 仍指向原来的旧对象，不会跟着变量改指向新对象。
- [U4] 用普通对象作为 toRef 的源时，修改 `count.value` 会同步到 `obj.count` 吗？这种源能驱动界面更新吗？
  - 关键点：`count.value` 与 `obj.count` 同步变化，但普通对象不是响应式源，读取不收集依赖、写入不触发更新，界面不会因它重新渲染。
- [U5] toRefs 常用于什么场景？它返回的结构是什么？
  - 关键点：toRefs 返回一个普通对象，把源对象的每个属性都包成指向原属性的 ref；常用于组合式函数返回多个状态，解构后各 ref 仍与源对象保持同步。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
