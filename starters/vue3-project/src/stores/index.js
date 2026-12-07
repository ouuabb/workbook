/**
 * Pinia 持久化插件。
 *
 * 插件在 store 创建后执行，因此可以在这里恢复旧状态。
 * $subscribe 监听后续修改，把状态写回 localStorage。
 * detached: true 表示订阅不跟随组件卸载。
 */
const PREFIX = 'reading-list:'

function read(key) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function write(key, state) {
  try {
    localStorage.setItem(key, JSON.stringify(state))
  } catch {
    // 隐私模式或空间不足时忽略，页面仍可正常使用。
  }
}

export function persistedState({ store }) {
  const key = `${PREFIX}${store.$id}`
  const saved = read(key)

  if (saved) {
    // $patch 可以一次合并多个字段，不必逐个赋值。
    // 注意：这里只恢复可序列化的普通状态。
    store.$patch(saved)
  }

  store.$subscribe(
    (_mutation, state) => {
      write(key, state)
    },
    { detached: true },
  )
}
