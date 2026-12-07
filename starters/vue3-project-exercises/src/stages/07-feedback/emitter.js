/**
 * 阶段 07-feedback · 通知与事件总线
 *
 * 本文件职责：mitt 事件总线：跨组件发送“复制、保存、请求完成”等通知。
 * 本阶段目标：用 mitt 把“请求完成、复制、保存”这类反馈送到全局 Toast。
 * 关键知识点：mitt、组合式函数、生命周期清理、定时器清理
 * 阅读顺序：emitter.js → useToast.js → ToastHost.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import mitt from 'mitt'

// 全局事件总线只用于“通知”这种跨组件、低耦合的动作。
// 业务状态仍然放在 Pinia，避免把 mitt 当成第二个 store。
export const emitter = mitt()
