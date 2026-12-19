// 持久化插件工厂：返回一个 Pinia 插件函数
// 提示：每个 store 创建时会执行一次这个插件
export function createPersistPlugin() {
  return ({ store }) => {
    // TODO（PINIA-6.2）：补全创建时恢复与变化时写回
    // 1. const key = `pinia-lab:${store.$id}`
    // 2. 读取 localStorage.getItem(key)；若有值，try { store.$patch(JSON.parse(saved)) } catch 忽略损坏数据
    // 3. store.$subscribe((_mutation, state) => {
    //      localStorage.setItem(key, JSON.stringify(state))
    //    }, { detached: true })
    // 注意：订阅要加 detached，避免跟随组件卸载被移除
  }
}
