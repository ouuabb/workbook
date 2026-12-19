// TODO: 实现持久化插件
// 返回一个 (store) => void 的插件函数：
// 1. 在 store.subscribe((mutation, state) => { ... }) 中判断 mutation.type === 'SET_THEME'，
//    用 localStorage.setItem(key, state.theme) 写入当前主题（用 try/catch 吞掉写入异常）
// 2. 保存并返回 subscribe 返回的取消函数
export function createPersistPlugin(key) {
  return (store) => {
    // TODO
  }
}
