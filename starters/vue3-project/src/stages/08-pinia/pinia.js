/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. Pinia 插件的最小完整例子：`pinia.use(({ store }) => { … })`，每个 store 创建时执行一次。
 * 2. 持久化的两个方向：
 *    - 恢复：store 创建时读 localStorage，用 `store.$patch(saved)` 灌回 state；
 *    - 写回：`store.$subscribe((mutation, state) => …)` 监听变化，把 state 深拷贝后存回 localStorage。
 * 3. `detached: true` 的含义：不让这个订阅跟着“创建它的组件”一起销毁。
 *    插件里本来就没有组件上下文，写出来是为了明确“订阅跟随 store 存亡”，不会被页面的卸载误伤。
 * 4. 所有 localStorage 读写都包 try/catch：隐私模式、容量满、被浏览器策略禁用时不至于白屏。
 *
 * 【API 最小用法】
 *   const pinia = createPinia()
 *   pinia.use(({ store }) => {
 *     const saved = readAll()[store.$id]
 *     if (saved) store.$patch(saved)
 *     store.$subscribe((_mutation, state) => { … }, { detached: true })
 *   })
 *   // 然后把 pinia 交给 app：`app.use(pinia)`（见 src/main.js）
 *   - store.$id：store 的唯一标识（'settings' / 'collections' / 'history' / 'environments'）。
 *   - $patch：用对象批量合并到 state。
 *   - $subscribe：state 变化后的回调，参数是 (mutation, state)。
 *
 * 【在本项目的数据流】
 *   刷新页面
 *     → main.js 先 app.use(pinia) → 第一次 useXxxStore() 创建 store
 *     → 本插件 readAll() 读出 { settings: {...}, collections: {...}, history: {...} }
 *     → 用 store.$id 找到属于自己那份快照，$patch 灌回 state
 *     → 之后任何 action（新增集合、记录历史、改设置）触发 $subscribe
 *     → JSON.parse(JSON.stringify(state)) 去掉响应式代理，写回同一个键
 *   存储结构：localStorage['vue3-api-console-v1'] = { [storeId]: state, … }，所有 store 共用一份 JSON。
 *
 * 【常见错误】
 *   1. 先订阅再恢复：$patch 会触发 $subscribe，把“默认值”写成快照，覆盖掉旧数据。本文件的顺序是先恢复、后订阅。
 *   2. 直接存 state 对象（`localStorage.setItem(key, JSON.stringify(state))` 里的 state 是 Proxy 也能序列化，
 *      但嵌套 ref 可能变成 `{value: …}` 之类的形状）：用 JSON.parse(JSON.stringify(state)) 生成纯数据快照更稳。
 *   3. 忘了 `detached: true` 又恰好在组件里调用 $subscribe：组件卸载后订阅被移除，持久化悄悄失效。
 *   4. 不 try/catch：`localStorage.setItem` 在容量超限时会抛 QuotaExceededError，整个 action 会中断。
 *   5. 在 store 里放函数、Date、Map：JSON 序列化会丢字段或变成字符串；持久化只适合纯数据。
 *   6. 换快照结构不升版本号：老用户的旧数据可能缺字段（本项目用 `-v1` 后缀，改结构时应换 key 或做迁移）。
 *   7. 在 SSR/Node 环境直接访问 localStorage：没有 window 会抛错；本项目是纯浏览器练习项目，未做兼容。
 *   8. 以为恢复是“整体替换”：$patch 传对象时会对嵌套对象逐层合并，快照里已经删掉的键仍可能留在 state 里；
 *      要完全替换得用 `$patch((state) => { … })` 自己清干净，或者换一个新的 STORAGE_KEY。
 *   9. 同一个 key 被多个 store id 写：本文件用 `next[store.$id] = …` 按 id 分区，不会互相覆盖。
 *
 * 【阅读顺序】
 *   本文件（插件怎么挂钩 store 生命周期）→ settings.js（一个被持久化的 Options Store）
 *   → 03-collections/collections.js、05-history/history.js（Setup Store 同样被持久化）
 *   → src/main.js 的 `app.use(pinia)` 顺序（插件在 store 首次使用时才执行）
 *   → SettingsDataView.vue（页面上如何看到并清掉这份数据）。
 *
 * 【对应 zx 笔记】
 *   - [Pinia 官方文档：Plugins](https://pinia.vuejs.org/core-concepts/plugins.html)
 *   - [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 */

import { createPinia } from 'pinia'

// 存储键带版本号：以后结构变化时可以换成 -v2，旧数据自然失效而不是把新代码读崩。
// 所有 store 共用这一个键，内部再按 store.$id 分区，避免出现很多零散的键。
const STORAGE_KEY = 'vue3-api-console-v1'

function readAll() {
  try {
    // 没存过时 getItem 返回 null，用 '{}' 兜底，再 || {} 防止存的是字符串 "null"。
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') || {}
  } catch {
    // 内容被手动改坏、或 localStorage 不可用时，当作“没有快照”，应用仍能正常启动。
    return {}
  }
}

function writeAll(value) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
  } catch {
    // 隐私模式或容量已满时不打断练习。
  }
}

// 创建 Pinia 实例；main.js 里 app.use(pinia) 之后，各 store 才能正常工作。
// 这里导出的是实例而不是“创建函数”：整个应用必须共用同一个 pinia，否则 store 会各自一份。
export const pinia = createPinia()

/**
 * 持久化插件：
 * 1. store 创建时，先从 localStorage 恢复同 id 的快照；
 * 2. 之后用 $subscribe 监听变化，节流前只做最简单的同步写入。
 *
 * 这是教学项目，所以持久化逻辑故意写得很直白；
 * 真实项目还要考虑版本号、迁移和防抖。
 *
 * pinia.use 的回调参数是 `{ store, app, options, pinia }`，这里只用到 store。
 * 执行时机：每个 store **第一次**被 useXxxStore() 创建之后，因此可以安全地 $patch 它的 state。
 */
pinia.use(({ store }) => {
  // 用 store.$id（'settings' / 'collections' / …）在整份快照里找自己那份。
  const saved = readAll()[store.$id]
  // 先恢复：$patch 会把快照里的字段合并进当前 state（快照里没有的字段保留默认值）。
  if (saved) store.$patch(saved)

  // 再订阅：顺序不能反，否则上面这次 $patch 会立刻触发写回，用快照覆盖自己。
  store.$subscribe(
    (_mutation, state) => {
      // 重新读一次而不是缓存在内存里：别的 store 可能刚写过同一份 JSON，重读才能保留它们的更新。
      const next = readAll()
      // JSON 深拷贝：state 是响应式代理，直接 stringify 有时会带上内部结构；
      // 同时这一步也顺带验证“state 是否可序列化”。注意 Date 会变成 ISO 字符串、函数与 undefined 会被丢掉。
      next[store.$id] = JSON.parse(JSON.stringify(state))
      writeAll(next)
    },
    // detached:true 表示订阅不绑定任何组件作用域，store 活着订阅就活着。
    // 如果不写，在组件内部创建的订阅会随组件卸载被移除，持久化会时灵时不灵。
    { detached: true },
  )
})
