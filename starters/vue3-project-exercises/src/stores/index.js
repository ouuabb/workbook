/**
 * TODO 阶段 09：Pinia 持久化插件。
 *
 * 目标：
 * 1. 创建 store 后读取 localStorage。
 * 2. 用 $patch 恢复状态。
 * 3. 用 $subscribe 写回状态。
 * 4. 处理 JSON 解析失败。
 */
const PREFIX = 'reading-list-exercise:'

export function persistedState({ store }) {
  // 现在什么也不做，所以刷新后数据会丢失。
  // 在这里补完插件，键名使用 PREFIX + store.$id。
  void store
  void PREFIX
}
