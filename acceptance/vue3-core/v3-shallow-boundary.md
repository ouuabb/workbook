# 验收单：v3-shallow-boundary

- 练习：`vue3-core/stages/02-reactivity/18-v3-shallow-boundary`
- 知识卡：VUE3-2.2.6 shallowRef 与 shallowReactive 的边界
- 验收版本：1

## 必过项

- [B1] 点击“改 views 并 triggerRef”后页面上的 `views` 递增。
- [B2] 点击“顶层 +1”后页面上的 `top` 递增。
- [B3] 点击“嵌套 +1”后页面上的 `nested.inner` 不更新，但脚本中 `state.nested.inner` 的值确实已增加。
- [C1] `bumpViews` 先执行 `profile.value.views += 1` 再调用 `triggerRef(profile)`；`bumpTop` 修改 `state.top`；`bumpNested` 修改 `state.nested.inner`；保留已有的 `shallowRef`、`shallowReactive` 定义和模板不变。

## 理解题

- [U1] `shallowRef` 和 `shallowReactive` 各自只追踪哪一层？
  - 关键点：`shallowRef` 只追踪 `.value` 的整体替换；`shallowReactive` 只追踪对象第一层属性的读写，不深层代理嵌套对象。
- [U2] 为什么 `bumpNested` 页面不更新，而 `bumpViews` 需要调用 `triggerRef(profile)`？
  - 关键点：`shallowReactive` 的嵌套对象不是代理，内部修改不触发依赖；`shallowRef` 内部修改同样不触发，只能用 `triggerRef` 手动通知依赖。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的深层响应式改写、持久化或额外依赖。
