// 按 Vue 3 官方响应式源码的核心流程简化出来的练习骨架。
// 官方源码入口：packages/reactivity/src/effect.ts、reactive.ts。
const targetMap = new WeakMap()
const proxyMap = new WeakMap()
const effectStack = []
let activeEffect = null

function isObject(value) {
  return value !== null && typeof value === 'object'
}

function cleanupEffect(effect) {
  // TODO：把 effect 从上一轮登记的每个依赖集合中移除，再清空 effect.deps。
}

class ReactiveEffect {
  constructor(fn) {
    this.fn = fn
    this.deps = new Set()
  }

  run() {
    // TODO：
    // 1. 重跑前调用 cleanupEffect(this)
    // 2. activeEffect 指向 this，并把 this 压入 effectStack
    // 3. 执行 this.fn()，在 finally 中弹出栈，并把 activeEffect 恢复为栈顶 effect
    return this.fn()
  }
}

export function effect(fn) {
  const runner = new ReactiveEffect(fn)
  runner.run()
  return runner.run.bind(runner)
}

export function track(target, key) {
  // TODO：没有 activeEffect 时直接返回；否则从 targetMap 找到 target/key 对应的依赖集合，
  // TODO：把 activeEffect 加入集合并登记到 activeEffect.deps。
}

export function trigger(target, key) {
  // TODO：从 targetMap 找到 target/key 对应的依赖集合，遍历集合并执行其中 effect 的 run()。
}

export function reactive(target) {
  // TODO：非对象直接返回；对象用 proxyMap 缓存 Proxy；
  // TODO：get 中读取值并 track，嵌套对象返回 reactive(value)；
  // TODO：set 中写入值，值变化时 trigger。
  return target
}
