# Pinia 专项索引

这一页把项目里用到的 Pinia 知识点集中起来。设置页只是载体：真正要练的是“状态放在哪里、派生怎么算、动作怎么改、组件怎么读、刷新怎么恢复”。

## 一句话

Pinia 是 Vue 3 官方推荐的状态管理库。它把跨页面共享的状态放进 store，组件通过 store 读写；状态变化可以被订阅，也可以被插件统一处理。

它和 Vuex 最大的区别：

- 没有 mutation，state 可以直接在 action 里改。
- 没有嵌套 module，store 本身就是模块。
- 对 TypeScript 和 `<script setup>` 更友好。
- 仍然支持 `$patch`、`$subscribe`、插件和 devtools。

## 两种 store 写法

### Setup Store

写法像一个 `setup()` 函数：

```js
export const useCounterStore = defineStore('counter', () => {
  const count = ref(0)
  const double = computed(() => count.value * 2)
  function increment() {
    count.value++
  }
  return { count, double, increment }
})
```

- `ref` / `reactive` 是 state。
- `computed` 是 getter。
- 普通函数是 action。
- 返回什么，外部才能用什么。

本项目：`03-collections/collections.js`、`05-history/history.js`。

### Options Store

写法像一个选项对象：

```js
export const useSettingsStore = defineStore('settings', {
  state: () => ({ compact: false, timeout: 10000 }),
  getters: {
    timeoutSeconds: (state) => state.timeout / 1000,
  },
  actions: {
    toggleCompact() {
      this.compact = !this.compact
    },
  },
})
```

- `state` 必须是函数，避免多个实例共享同一份对象。
- getter 用 `state` 参数或 `this`。
- action 里的 `this` 就是 store 实例。

本项目：`06-environments/environments.js`、`08-pinia/settings.js`。

## state、getters、actions 的边界

- state：真正被保存的数据。能由别的 state 算出来的，不要重复存。
- getters：从 state 派生，带缓存；不要在 getter 里发请求或改 state。
- actions：改 state、发请求、调用其他 store 的地方；可以同步，也可以异步。

判断方法：**刷新后还要保留的，是 state；能算出来的，是 getter；会改变 state 或产生副作用的，是 action。**

## storeToRefs

```js
const settings = useSettingsStore()
const { compact } = storeToRefs(settings)
```

- 直接解构 `const { compact } = settings` 会丢掉响应式。
- `storeToRefs` 只把 state 和 getters 转成 ref，action 仍然从 store 上取。
- 模板里需要解构时，优先 `storeToRefs`。

## $patch

`$patch` 用来一次改多个字段，减少中间状态和订阅次数。

```js
settings.$patch({ compact: false, timeout: 10000 })
settings.$patch((state) => {
  state.timeout = 5000
})
```

对象形式适合简单赋值；函数形式适合数组 push、条件修改等复杂操作。

## $subscribe

`$subscribe` 监听 store 的变更。

```js
store.$subscribe((mutation, state) => {
  console.log(mutation.type, mutation.storeId, state)
}, { detached: true })
```

- 默认情况下，组件卸载后订阅会停止；`detached: true` 让订阅跟随 store，而不是组件。
- 第二个参数是当前 state；持久化插件就是在这里写 localStorage。
- 不要在订阅里无条件再改同一个 store，容易循环。

## 插件

Pinia 插件是一个函数，接收 `{ pinia, app, store, options }`。

```js
pinia.use(({ store }) => {
  // 给每个 store 做统一增强
})
```

本项目用它做两件事：

1. store 创建时按 `store.$id` 从 localStorage 恢复快照。
2. 用 `$subscribe` 把变化写回，`detached: true`。

注意顺序：**先恢复，再订阅**。如果先订阅，恢复动作本身又会被写回一次。

## 跨 store

store 可以在 action 里调用另一个 store：

```js
const history = useHistoryStore()
history.removeForCollection(id)
```

本项目：删除集合时，`collections` 的 action 清理 `history` 里对应的记录；设置数据页一次重置三个 store。

跨 store 的原则：

- 由“拥有者”发起清理，不要让子组件同时改三个 store。
- 避免循环依赖：A 的 action 调 B，B 的 action 又调 A。
- 跨 store 的流程放在 action 里，页面只调用一个入口。

## 持久化

本项目只持久化设置、集合、历史、环境四个 store：

```text
localStorage['vue3-api-console-v1']
  ├─ collections
  ├─ history
  ├─ environments
  └─ settings
```

关键点：

- `JSON.parse` / `JSON.stringify` 都可能抛错，必须 try/catch。
- 写回前重新读一次，避免覆盖其他 store 的快照。
- 用 `JSON.parse(JSON.stringify(state))` 去掉 Proxy，localStorage 不能直接存 Proxy。
- 键名集中在 `pinia.js` 的 `STORAGE_KEY`，不要在页面里散写字符串。
- 清空 localStorage 后应用应能回默认值，而不是白屏。

## 本项目怎么读

1. 先看 `03-collections/collections.js`：Setup Store、getters、actions、跨 store。
2. 再看 `05-history/history.js`：Setup Store、数组上限、`$subscribe` 的写回结果。
3. 然后看 `06-environments/environments.js`：Options Store、可写 computed。
4. 最后看 `08-pinia/settings.js` 和 `pinia.js`：Options Store、`$patch`、插件、持久化。
5. 打开设置页，改值、刷新、清空 localStorage、写坏 JSON，观察恢复路径。

## 常见错误

- 直接解构 store，导致页面不更新。
- 在 getter 里改 state。
- `state` 写成对象而不是函数。
- 插件里先订阅后恢复，导致恢复动作被写回。
- 持久化时直接存 Proxy。
- 在组件里散写 `localStorage` 键名。
- 把能算出来的值也存进 state，刷新后出现两份不一致的数据。

## 官方文档

- [Pinia 核心概念](https://pinia.vuejs.org/core-concepts/)
- [Setup Store](https://pinia.vuejs.org/core-concepts/#setup-stores)
- [Plugins](https://pinia.vuejs.org/core-concepts/plugins.html)
