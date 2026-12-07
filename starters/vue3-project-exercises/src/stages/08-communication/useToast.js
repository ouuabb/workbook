import emitter from '../../shared/utils/emitter'

/**
 * 阶段 8 / 工作流：通过 mitt 发通知
 *
 * 你要完成：
 * 1. 实现 toast(message, type = 'info')。
 * 2. 用 emitter.emit('toast', { message, type }) 发出事件。
 *
 * 不要直接操作 ToastStack 的数组；ToastStack 负责订阅和渲染。
 */
export function useToast() {
  function toast(message, type = 'info') {
    // TODO：通过事件总线发出通知。
  }

  return {
    toast
  }
}
