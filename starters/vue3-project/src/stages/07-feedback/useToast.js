/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 【本文件在教什么】
 * 一个“薄到只有一行”的 composable：它不保存状态、不操作 DOM，只把“弹一条提示”这件事封装成一个稳定的函数。
 * 这样业务代码写 `toast.show('已保存')`，而不用记住事件名、payload 形状和 emitter 从哪 import。
 * 对比：
 * - useRequestRunner：有状态（loading/response）、有生命周期清理；
 * - useToast：无状态、只发事件。
 * 两种都属于 composable，区别在于是否需要 return 响应式状态。
 *
 * 【API 最小用法】
 *   const toast = useToast()
 *   toast.show('已保存')                 // type 默认 'info'
 *   toast.show('请求失败', 'error')      // 也可以用 'success' / 'warn'，样式类名由 ToastHost 的 :class 接收
 *   底层就是：emitter.emit('toast', { message: String(message), type })
 *
 * 【在本项目的数据流】
 *   页面 / store 调用 toast.show(...)
 *     → 本函数 emit 事件（不关心有没有人听、听了之后显示在哪）
 *     → ToastHost 订阅到，往自己的 items 里加一条，2600ms 后移除
 *   因此本文件不引入任何响应式 API：它没有需要渲染的东西。
 *
 * 【常见错误】
 *   1. 在 useToast 里自己 `mitt()`：ToastHost 订阅的是另一个实例，提示永远不出现。emitter 必须来自同一个模块。
 *   2. 以为 `show` 是同步显示：它只是发布事件，真正渲染发生在 ToastHost，DOM 更新要等下一次渲染。
 *   3. 在 show 里做校验/去重（比如“同样的提示 1 秒内只弹一次”）：这是宿主组件的职责；
 *      本函数保持纯发布，才容易测试和复用。
 *   4. `const { show } = useToast()` 之后又在别处重新创建：没问题——show 里没有 this，
 *      但更推荐把 toast 实例在模块里创建一次（本项目在页面里各建一次也安全）。
 *   5. 传对象当 message：`String({})` 会变成 '[object Object]'；要传可读文案，调试信息放第二个参数或 console。
 *   6. 组件卸载后仍调用 show：事件会照常发出，但若 ToastHost 也已卸载就没人接收；
 *      本项目 ToastHost 挂在 App 根部，切页面不会卸载，所以提示能跨页面存活。
 *
 * 【阅读顺序】
 *   emitter.js（事件从哪来）→ 本文件（怎么发）→ ToastHost.vue（怎么收、怎么自动关闭、怎么清理）
 *   → 任意一个调用 toast.show 的页面（例如 03-collections/CollectionsView.vue）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 *   - [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 */

import { emitter } from './emitter.js'

/**
 * 一个极薄的 toast composable。
 * 只负责发事件；真正的列表、定时器和清理在 ToastHost 里。
 */
export function useToast() {
  // 统一 payload 形状：{ message, type }。消费方（ToastHost）就不必对参数做各种兼容判断。
  function show(message, type = 'info') {
    // String() 兜底：传 Error、数字或 undefined 都不会让模板渲染出奇怪的东西。
    emitter.emit('toast', { message: String(message), type })
  }

  // 只暴露 show，不暴露 emitter 本身：调用方无法借此监听别的事件，接口边界更清晰。
  return { show }
}
