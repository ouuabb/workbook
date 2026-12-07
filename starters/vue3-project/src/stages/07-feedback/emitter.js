/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 【本文件在教什么】
 * 1. mitt 的最小用法：`const emitter = mitt()` → `emitter.on(事件名, 回调)` / `emitter.emit(事件名, 数据)` / `emitter.off(...)`。
 * 2. “模块级单例”这件事：emitter 在模块顶层创建并 export，ES Module 只会执行一次，
 *    所以任何文件 import 到的都是同一个实例——发布方和订阅方才能对上号。
 * 3. 边界：事件总线只用来传“通知”这类一次性动作，业务数据仍然放 Pinia。
 *    如果连列表、选中项都走 mitt，就会出现“数据从哪来”无法追踪、刷新页面就丢的问题。
 *
 * 【API 最小用法】
 *   import { emitter } from './emitter.js'
 *   const handler = (payload) => { … }
 *   emitter.on('toast', handler)     // 订阅（组件里通常放 onMounted，并在 onUnmounted 里 off）
 *   emitter.emit('toast', { message: '已保存', type: 'success' })  // 发布
 *   emitter.off('toast', handler)    // 取消订阅：必须传同一个函数引用
 *
 * 【在本项目的数据流】
 *   useToast().show() → emitter.emit('toast', { message, type })
 *     → ToastHost 在 onMounted 里 emitter.on('toast', push) 收到
 *     → push 往 items 里加一条并设置 2600ms 后移除
 *     → ToastHost 卸载时 emitter.off('toast', push)
 *   调用方可能来自任何地方：HomeView 保存成功、集合删除、设置页重置、复制按钮……
 *   它们都不需要知道“提示框在页面哪里”，这就是事件总线解耦的价值。
 *
 * 【常见错误】
 *   1. 在每个组件里 `mitt()`：每次调用都创建一个新实例，A 组件 emit、B 组件收不到——这是 mitt 最经典的坑。
 *      正确做法就是本文件这样，模块顶层只创建一次再 export。
 *   2. 事件名拼错（'taost'）：mitt 不做任何校验，拼错就是静默无反应，排查时先确认 `.on` 与 `.emit` 的字符串一致。
 *   3. 只 on 不 off：组件销毁后回调仍会被调用，轻则重复弹提示，重则访问已销毁的响应式数据。
 *   4. 用 mitt 传业务状态（比如把“当前用户”放进事件）：刷新页面就没了，也无法被 devtools 追踪；
 *      业务状态放 Pinia，mitt 只传“发生了某件事”。
 *   5. 在 `on` 里传匿名箭头函数，之后想 off 却拿不到同一个引用：必须先把处理函数命名保存下来。
 *   6. 把这个 emitter 当成“全局变量”随便写状态：单例会一直活着，写进去的数据永远不会被自动清理。
 *
 * 【阅读顺序】
 *   本文件（唯一的实例从哪来）→ useToast.js（谁负责 emit）→ ToastHost.vue（谁负责 on、定时关闭、清理）
 *   → 01-shell/App.vue（ToastHost 挂在哪一层，为什么切页面提示还在）
 *   → 02-workbench/HomeView.vue（业务代码怎么调用 toast.show）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
 *   - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 */

import mitt from 'mitt'

// 全局事件总线只用于“通知”这种跨组件、低耦合的动作。
// 业务状态仍然放在 Pinia，避免把 mitt 当成第二个 store。
//
// 关键点：这里在模块顶层创建一次。ES Module 有“只执行一次”的语义，
// 所以 app 里所有 `import { emitter }` 拿到的都是同一个对象；
// 如果写成 `export function createEmitter() { return mitt() }` 再到处调用，发布方和订阅方就会各拿一个实例。
export const emitter = mitt()
