// 纯工具函数：组件外使用，不依赖 Vuex 实例
export function formatTime(timestamp) {
  return new Date(timestamp).toLocaleTimeString('zh-CN')
}
