import mitt from 'mitt'

/**
 * 全局事件总线。
 *
 * 适合“通知”这类与组件树无关的广播。
 * 组件卸载时必须取消监听，否则会重复响应。
 */
export const emitter = mitt()
