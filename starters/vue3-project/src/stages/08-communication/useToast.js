import emitter from '../../shared/utils/emitter'

// 所有组件都通过事件总线发通知，不直接操作 ToastStack 的内部数组。
export function useToast() {
  function toast(message, type = 'info') {
    emitter.emit('toast', {
      message,
      type
    })
  }

  return {
    toast
  }
}
