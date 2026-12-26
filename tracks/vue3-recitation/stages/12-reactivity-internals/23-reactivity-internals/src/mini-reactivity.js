// TODO 1：维护 activeEffect、effectStack、targetMap
// targetMap 保存 target → key → effect 集合；WeakMap 或 Map 均可
// 注意把清理旧依赖、读取时登记、写入时触发分别交给下面的函数

// TODO 2：实现 cleanupEffect、track、trigger
// track 只在 activeEffect 存在时登记依赖；trigger 只重跑订阅了该 key 的 effect
// 需要覆盖数组和 Map/Set 的迭代键（如 for...of、keys、values、entries 的遍历），
// 并保证 Map/Set 的 set/add/delete 与迭代方法在代理上可以正常调用

// TODO 3：实现 effect：立即执行一次，重跑前清理旧依赖，入栈/出栈并恢复外层 activeEffect
// 返回可重复调用的 runner；支持嵌套 effect 后恢复外层 effect
export function effect(fn) {
  // 占位：只返回原函数，尚未收集依赖
  return fn
}

// TODO 4：实现 reactive：Proxy 的 get 调用 track，set 和 delete 调用 trigger
// 值没有变化时不重复触发；深层对象读取后再次访问同一对象应复用缓存的 Proxy
export function reactive(target) {
  // 占位：直接返回原对象
  return target
}
