/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 本文件职责：mitt 事件总线：跨组件发送“复制、保存、请求完成”等通知。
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

import mitt from 'mitt'

// 全局事件总线只用于“通知”这种跨组件、低耦合的动作。
// 业务状态仍然放在 Pinia，避免把 mitt 当成第二个 store。
export const emitter = mitt()

/*
 * 练习指导 · 阶段 07（本文件已完成，只有 3 行有效代码）
 *
 * 本文件练什么：事件总线是“通知通道”，不是状态容器。
 *   输入：emitter.emit('toast', { message, type })；输出：所有 emitter.on('toast', fn) 的订阅者。
 *   type 约定：'info' | 'warn' | 'error'（ToastHost 用同名 CSS 类）。
 *
 * 为什么不用 Pinia 做 toast：toast 是“一次性通知”，没有需要持久化的状态；
 * 用 mitt 可以让发送方（任意页面）和接收方（App 里的 ToastHost）互不 import。
 *
 * 验收：任意页面调用 useToast().show('x') 后，页面右下/顶部出现一条提示，约 2.6 秒消失。
 *
 * 常见错误：
 *   - 用 emitter 存业务数据（刷新即丢、无法追踪来源），业务状态仍应放 Pinia；
 *   - 订阅后忘记 off，组件卸载后回调仍执行并操作已销毁的 ref；
 *   - 事件名写成 'Toast' 和 'toast' 两套。
 *
 * 参考版：starters/vue3-project/src/stages/07-feedback/emitter.js
 */
