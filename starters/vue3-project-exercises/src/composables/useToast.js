import { emitter } from '../utils/emitter'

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
