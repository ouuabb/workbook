# 验收单：composables-basics

- 练习：`vue3-recitation/stages/09-composables/19-composables-basics`
- 知识卡：VUE3R-9.1 组合式函数
- 验收版本：1

## 必过项

- [B1] `useCounter` 用 `reactive` 以 `initial` 初始化 `count`，`computed` 计算 `double`，通过 `toRefs` 返回状态，并提供 `increment`、`reset`；两个计数器实例互不影响。
- [B2] `useTimer` 用 `setInterval` 每秒给 `seconds` 加 1；`start` 先清理旧定时器并置 `running` 为 `true`，`stop` 清理定时器、置 `running` 为 `false` 且可重复调用；函数内用 `onUnmounted(stop)` 注册卸载清理。
- [B3] `App.vue` 在 `script setup` 顶层调用两次 `useCounter()`（初始值 0 和 5），`TimerLab.vue` 在 `script setup` 顶层调用一次 `useTimer()`；点击回调演示按钮能在事件回调里调用 `useCounter(10)` 并得到 count=10、double=20，`useCounter` 的调用不受 setup 同步时机限制。
- [B4] 点击第一个计数器 +1 后只有第一个变化；点击 reset 后第一个归零；定时器 start 后递增，运行中再次调用 start 后旧定时器被清理、seconds 继续累加且仍保持每秒只加 1（不归零），stop 后停止且重复停止无报错；计时运行中卸载 `TimerLab` 时日志出现 `running=false`。
- [B5] 模块级共享状态演示生效：两个 `useSharedCounter()` 实例显示同一 count，点击任一实例的 +1 或 reset 后两个面板同时变化。
- [C1] 只修改 `src/useCounter.js` 和 `src/useTimer.js` 中 `TODO` 标记的代码范围；保留 `src/App.vue`、`src/TimerLab.vue`、`src/useSharedCounter.js`、模板和入口，不引入额外依赖。
- [C2] 不引入额外依赖或新文件；页面初始可渲染且不抛错。

## 理解题

- [U1] 依赖组件实例的组合式函数为什么必须在 setup 同步阶段调用？useCounter 和 useTimer 对调用时机的要求分别是什么？
  - 关键点：依赖组件实例的组合式函数需要实例上下文，放到事件回调、定时器或 await 之后会丢失实例上下文，内部 onUnmounted 等钩子注册不上，因此要写在 script setup 顶层，不要把需要在其中注册生命周期钩子的组合式函数放到 onMounted 里调用；useTimer 在函数内调用 onUnmounted，因此要写在 script setup 顶层；useCounter 只创建 reactive、computed，是纯状态工厂，不依赖组件实例，不受 setup 同步调用时机限制，放在事件回调或定时器里也能工作。
- [U2] 模块顶层状态和函数体内状态有什么区别？返回 reactive 对象时怎么避免外部解构丢响应式？
  - 关键点：模块顶层状态所有调用方共享同一份，函数体内状态每个调用方独立；返回 reactive 对象时用 toRefs，或让调用方读取属性。
- [U3] 组合式函数创建了定时器、watch 或事件监听，清理责任应该放在哪里？组件外场景可以怎么办？
  - 关键点：组合式函数自己负责清理，清理代码与创建代码放同一函数并保证 stop 幂等；组件内可用 onUnmounted 清理，组件外场景可以用 onScopeDispose 或返回 stop。
- [U4] 在组合式函数里发起请求后，请求未完成时组件卸载了，应该怎样清理？
  - 关键点：组合式函数负责在 onUnmounted 或 onScopeDispose 中取消请求，可用 AbortController 的 abort 或请求库的取消方法，并让清理函数可重复调用；返回 stop 供组件外调用。
- [U5] 与 mixin 相比，组合式函数在引入方式和命名冲突上有什么优势？
  - 关键点：组合式函数通过 import 显式引入、通过返回值显式接线，来源和冲突更容易追踪；mixin 通过 this 隐式合并，同名项可能覆盖，新代码更推荐组合式函数。
- [U6] 组合式函数内部可以继续调用其他组合式函数吗？这样组织逻辑有什么好处？
  - 关键点：可以；组合式函数是普通函数，内部可以继续调用其他组合式函数，把更细粒度的状态和逻辑组合起来复用。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
