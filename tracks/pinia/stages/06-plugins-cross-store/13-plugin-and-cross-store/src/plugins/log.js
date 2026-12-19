// 一个最小的 Pinia 插件：只对使用它的这个 pinia 实例生效
export function createLogPlugin() {
  return ({ store }) => {
    store.$subscribe(
      (mutation) => {
        console.log(`[pinia-plugin] ${store.$id}`, mutation.type)
      },
      { detached: true },
    )
  }
}
