# 验收单：lifecycle-hooks

- 练习：`vue3-recitation/stages/05-lifecycle/11-lifecycle-hooks`
- 知识卡：VUE3R-5.1 生命周期
- 验收版本：1

## 必过项

- [B1] 页面加载后子组件依次出现“子 beforeMount”“子 mounted”日志。
- [B2] 子组件 onMounted 后节点显示 `DIV`（`mountEl.value.tagName` 读取成功）。
- [B3] 点击“改文本”后先出现“子 beforeUpdate”，再出现“子 updated”；点击“卸载子组件”后先出现“子 beforeUnmount”，再出现“子 unmounted”。
- [B4] 重新挂载子组件后再次出现“子 beforeMount”“子 mounted”日志。
- [B5] 代码检查：`src/LifeChild.vue` 在 setup 中通过 `onBeforeMount`、`onMounted`、`onBeforeUpdate`、`onUpdated`、`onBeforeUnmount`、`onUnmounted` 六个组合式 API 注册钩子，并在 `onMounted` 中读取 `mountEl.value.tagName` 赋值给 `mountedTag`。
- [B6] 点击“显示缓存子组件”后依次出现“子 beforeMount”“子 mounted”“子 activated”；点击“移出缓存子组件”后只出现“子 deactivated”，不出现卸载日志；再次显示只出现“子 activated”。
- [B7] 点击“子组件抛错”后日志出现“捕获错误：子组件示例错误 / ...”，页面保持可用，其他按钮仍能触发对应日志。
- [C1] 只修改 `src/LifeChild.vue` 中 `TODO` 标记的钩子注册（包括六处挂载/更新/卸载钩子以及 KeepAlive 的 onActivated、onDeactivated）；保留父组件、ErrorChild、模板、入口和样式，不引入额外依赖。

## 理解题

- [U1] onMounted 在什么时候执行？它只在客户端还是服务端运行，KeepAlive 重新激活时会再次执行吗？
  - 关键点：在同步子组件和自身 DOM 挂载完成后执行；只在客户端运行，每个实例一次；KeepAlive 重新激活时只触发 onActivated，onMounted 不再执行。
- [U2] onBeforeUpdate 和 onUpdated 分别在什么时机执行？
  - 关键点：响应式状态变化导致组件重新渲染前执行 onBeforeUpdate，此时 DOM 仍为旧状态；更新完 DOM 后执行 onUpdated，首次挂载时跳过，回调里修改状态会再次触发更新。
- [U3] onActivated 和 onDeactivated 什么时候触发？
  - 关键点：KeepAlive 缓存组件插入和移出时触发；首次挂载也触发 onActivated，组件卸载也触发 onDeactivated，影响缓存树中的后代组件。
- [U4] onErrorCaptured 收到哪些参数？返回 false 有什么作用？它能捕获哪些来源的错误？
  - 关键点：接收 (err, instance, info)；返回 false 可阻止错误继续向上传递；错误来源包括渲染、事件处理、生命周期、setup、侦听器、指令和过渡钩子。
- [U5] onRenderTracked、onRenderTriggered 和 onServerPrefetch 分别在什么场景下使用？
  - 关键点：onRenderTracked 和 onRenderTriggered 仅在开发模式用于调试渲染依赖；onServerPrefetch 只在服务端渲染时执行，用于预取数据，返回 Promise 时服务端会等待。
- [U6] 组合式生命周期钩子如何注册？同一钩子可以注册多次吗？Options API 的 beforeCreate、created、beforeMount、mounted、beforeUpdate、updated、beforeUnmount、unmounted、errorCaptured、activated、deactivated 分别对应哪些组合式钩子？
  - 关键点：组合式生命周期钩子在 setup 阶段同步注册并绑定当前组件实例；同一钩子可注册多次，按注册顺序执行；beforeCreate、created 对应 setup 本身，beforeMount→onBeforeMount，mounted→onMounted，beforeUpdate→onBeforeUpdate，updated→onUpdated，beforeUnmount→onBeforeUnmount，unmounted→onUnmounted，errorCaptured→onErrorCaptured，activated→onActivated，deactivated→onDeactivated。
- [U7] onBeforeUnmount 和 onUnmounted 分别在什么时机执行？此时实例和响应式作用处于什么状态？
  - 关键点：onBeforeUnmount 在实例卸载前执行，实例功能完整；onUnmounted 在组件卸载完成后执行，子组件已卸载，相关响应式作用已停止。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
