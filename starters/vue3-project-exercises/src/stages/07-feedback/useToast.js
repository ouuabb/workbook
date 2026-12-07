/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 本文件职责：Toast 组合式函数：创建消息，交给 ToastHost 排队展示。
 * 本阶段目标：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。
 * 关键知识点：mitt、组合式函数、生命周期清理、定时器清理
 * 阅读顺序：emitter.js → useToast.js → ToastHost.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 mitt 事件总线怎么用](https://cordis.234.wiki/notes/f45a2b87-8cf0-4f45-9ba1-0a0e2713eab8)
 * - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *
 */

import { emitter } from './emitter.js'

/**
 * 一个极薄的 toast composable。
 * 只负责发事件；真正的列表、定时器和清理在 ToastHost 里。
 */
export function useToast() {
  function show(message, type = 'info') {
    emitter.emit('toast', { message: String(message), type })
  }

  return { show }
}
