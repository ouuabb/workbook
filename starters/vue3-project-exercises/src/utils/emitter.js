import mitt from 'mitt'

// 全局事件总线只用于“通知”这种跨组件、低耦合的动作。
// 业务状态仍然放在 Pinia，避免把 mitt 当成第二个 store。
export const emitter = mitt()
