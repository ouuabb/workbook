import { emitter } from '../utils/emitter.js'

/**
 * 发送一条短提示。
 *
 * composable 不是组件，它只复用逻辑，不产生 DOM。
 * 任何页面或 store 都可以调用。
 */
export function useToast() {
  function notify(text) {
    emitter.emit('toast', String(text))
  }

  return { notify }
}
