import store from './index'

// 组件外直接使用导出的 store 单例（不经过 this.$store）
export function readThemeOutsideComponent() {
  return store.state.theme
}
