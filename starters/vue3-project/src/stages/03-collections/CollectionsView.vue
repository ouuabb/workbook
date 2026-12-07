<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 【本文件在教什么】
 * 1. “地址栏就是筛选状态的唯一来源”：`?q=` 和输入框双向同步。
 *    - 路由 → 输入框：watch(() => route.query.q)；
 *    - 输入框 → 路由：watch(q) 里 router.replace。
 *    这样刷新、分享链接、浏览器后退都能还原筛选条件，而不是把关键词藏在组件里。
 * 2. storeToRefs 和普通解构的区别：`const { collections } = storeToRefs(store)` 才是响应式的。
 * 3. 用 computed 做搜索过滤，而不是在模板里写 `collections.filter(...)`（模板里写会在每次渲染时重算，且没法复用）。
 * 4. 表单状态用 reactive，再用 toRefs 拆出字段给 v-model；`@submit.prevent` 让回车也能提交。
 *
 * 【API 最小用法】
 *   const route = useRoute(); const router = useRouter()
 *   const q = ref(String(route.query.q || ''))            // 路由 query 永远是字符串或数组，先 String() 归一
 *   watch(() => route.query.q, (v) => { q.value = String(v || '') })
 *   watch(q, (v) => router.replace({ query: { ...route.query, q: v || undefined } }))
 *   const { collections } = storeToRefs(store)
 *   const filtered = computed(() => collections.value.filter(...))
 *
 * 【在本项目的数据流】
 *   route.query.q ──watch──▶ q（输入框 v-model）──watch──▶ router.replace({ query: { q } })
 *        ▲                                                          │
 *        └──────────────── 地址栏变化（刷新/后退/外链）───────────────┘
 *   collections（来自 store，storeToRefs 保持响应）──computed──▶ filtered ──▶ v-for 列表
 *   创建：createCollection() → store.addCollection() → 跳 collection-detail
 *   删除：removeCollection() → window.confirm → store.removeCollection() → 历史也被 store 一起清掉
 *
 * 【常见错误】
 *   1. `const { collections } = store` 直接解构：新增集合后列表不更新，因为拿到的是脱离响应式的快照。
 *   2. 用 router.push 同步搜索词：每敲一个字就压入一条浏览器历史，用户点“后退”要点十几次；用 replace。
 *   3. 同步 query 时写成 `query: { q: value }`：把其它 query 参数（比如别的筛选）全冲掉了；
 *      这里用 `...route.query` 合并，再用 `|| undefined` 让“空值”整个键消失。
 *   4. 以为 watch(q) 不会触发自己：route 变化 → q 变 → 又 replace 一次。因为写回的值和地址栏相同，
 *      Vue Router 会判定为重复导航直接忽略，不会死循环；但理解这条链路才能放心。
 *   5. 在模板里写 `q ? ... : ...` 判空时忘了 q 是 ref：模板自动解包，写 `q` 就对，写 `q.value` 反而不对。
 *   6. 忘记 `.trim().toLowerCase()` 就 includes：大小写和前后空格会让用户觉得“搜不到”。
 *   7. 用 alert/confirm 之后不清输入框：本文件创建成功后会清空 name/description，下一次创建不用手动删。
 *
 * 【阅读顺序】
 *   先读 collections.js（collections 从哪来、addCollection/removeCollection 做什么）
 *   → 本文件（搜索同步 + 列表渲染 + 表单）→ CollectionDetailView.vue（路由参数怎么取集合）
 *   → RequestList.vue（作用域插槽）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 *   - [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 */

/*
 * 知识卡片（会重复出现）
 *
 * Pinia 的 storeToRefs 只把 state 和 getter 转成 ref。
 * action 是函数，不能从 storeToRefs 里拿，仍然要写 collectionsStore.addCollection()。
 * 修改集合列表时不要直接改 store 内部数组，走 action。
 */

import { computed, onMounted, reactive, ref, toRefs, watch } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import AppInput from '../02-workbench/AppInput.vue'
import { useCollectionsStore } from './collections.js'
import { useToast } from '../07-feedback/useToast.js'

const route = useRoute()
const router = useRouter()
const toast = useToast()
const store = useCollectionsStore()

// storeToRefs 只处理 state / getter；action 仍在 store 上调用（见 createCollection）。
// 这里的 collections 是一个 ref，所以脚本里要写 collections.value，模板里直接写 collections。
const { collections } = storeToRefs(store)

// 首次进入时从地址栏读 q，保证“刷新/带参数打开”时输入框有值。
// String(...) 是因为 query 可能是 undefined、数组或其它类型，统一成字符串。
const q = ref(String(route.query.q || ''))

// 表单是“一起出现的一组字段”，用 reactive；用 toRefs 拆出 name/description 是为了 v-model 能独立绑定。
const form = reactive({ name: '', description: '' })
// 这里再用一次 toRefs：表单对象的字段可以单独 v-model。
// 若直接 `draft.name` 在模板里也能用，但在脚本里要改就得写 form.name；拆成 ref 后两边写法一致。
const { name, description } = toRefs(form)

// 搜索过滤：computed 只依赖 q 和 collections，两者不变就复用上次结果。
// 注意关键词为空时直接返回原数组（而不是复制一份），这样“0 / N”的计数和列表引用都保持一致。
const filtered = computed(() => {
  const keyword = q.value.trim().toLowerCase()
  if (!keyword) return collections.value
  return collections.value.filter((collection) => {
    // description 在 store 里保证是字符串（trim 过），所以这里可以放心 toLowerCase。
    return (
      collection.name.toLowerCase().includes(keyword) ||
      collection.description.toLowerCase().includes(keyword)
    )
  })
})

// 地址栏是筛选条件的唯一来源，刷新和后退都不会丢。
// 只监听 route.query.q 这个“来源”，不监听整个 route：整个 route 变化太频繁，会把无关跳转也当成筛选变化。
watch(
  () => route.query.q,
  (value) => {
    q.value = String(value || '')
  },
)

// 用户输入时用 replace，避免每个字都压入一条浏览器历史。
// `q: value.trim() || undefined`：空串/全空格时置 undefined，Vue Router 会把这个键从 URL 里删掉，
// 地址栏回到干净的 /collections，而不是留下 ?q=。
watch(q, (value) => {
  router.replace({
    query: {
      // 先展开原有 query，再覆盖 q，保证别的参数不被冲掉。
      ...route.query,
      q: value.trim() || undefined,
    },
  })
})

// 兜底同步一次：组件挂载时再读一遍地址栏。
// 这一步在正常流程里和 ref 初始化重复，但 keep-alive 恢复或路由在挂载前就变化时，它能保证输入框和 URL 一致。
onMounted(() => {
  q.value = String(route.query.q || '')
})

function createCollection() {
  // 空校验放在页面层：store 里虽然也有兜底名，但“空名”对用户来说是操作错误，应该提示而不是静默改名。
  if (!name.value.trim()) {
    toast.show('集合名不能为空', 'warn')
    return
  }
  const collection = store.addCollection(name.value, description.value)
  // 清空表单：否则下一次点创建还是旧内容，容易误建重复集合。
  name.value = ''
  description.value = ''
  toast.show('集合已创建')
  // 编程式导航：用 name + params，而不是手拼 `/collections/${id}`，路径改了也不用改这里。
  router.push({ name: 'collection-detail', params: { collectionId: collection.id } })
}

function removeCollection(collection) {
  // window.confirm 是同步的：用户点取消返回 false，直接退出。
  // 真实项目会用自定义弹窗组件，这里用原生 confirm 是为了不引入依赖。
  if (!window.confirm(`删除集合「${collection.name}」及其请求？`)) return
  store.removeCollection(collection.id)
  toast.show('集合已删除')
}
</script>

<template>
  <!-- 页头是纯展示；数据全部来自 script，模板不做计算。 -->
  <div class="page-head">
    <h1>集合</h1>
    <p class="lead">把同一类请求放在一起。集合和请求都保存在本地。</p>
  </div>

  <!--
    工具条：AppInput 的 v-model="q" 会展开成 :model-value + @update:model-value。
    q 变化 → watch(q) → router.replace 更新地址栏，这是“输入框驱动 URL”的那一半。
  -->
  <div class="toolbar">
    <label>
      搜索
      <AppInput v-model="q" placeholder="按名称或说明筛选" aria-label="搜索集合" />
    </label>
    <!-- 同时显示“命中数 / 总数”，用户能看出是筛选生效还是本来就没有数据。 -->
    <span class="hint">{{ filtered.length }} / {{ collections.length }} 个集合</span>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>全部集合</h2>
      <!-- requestCount 是 store 的 getter，直接从 store 读；它不是 ref，所以不加 .value。 -->
      <span class="hint">共 {{ store.requestCount }} 个请求</span>
    </div>

    <!-- 有结果就渲染列表，没结果走下面的空态；两个分支互斥，避免“空提示和列表同时出现”。 -->
    <ul v-if="filtered.length" class="list">
      <!-- :key 用稳定 id，不要用下标：删除中间一项时下标会错位，导致复用错组件状态。 -->
      <li v-for="collection in filtered" :key="collection.id" class="list-item">
        <div class="list-main">
          <!-- 命名路由 + params 生成 /collections/:collectionId；比字符串拼接更抗路径改动。 -->
          <RouterLink
            class="list-title"
            :to="{ name: 'collection-detail', params: { collectionId: collection.id } }"
          >
            {{ collection.name }}
          </RouterLink>
          <span class="list-meta">
            {{ collection.requests.length }} 个请求
            <!-- <template v-if> 只控制内容，不会多渲染一层 DOM。 -->
            <template v-if="collection.description"> · {{ collection.description }}</template>
          </span>
        </div>
        <div class="list-side">
          <button class="btn ghost" type="button" @click="removeCollection(collection)">删除</button>
        </div>
      </li>
    </ul>
    <!-- 空态分两种：搜不到 vs 一条都还没有。提示不同，用户下一步动作也不同。 -->
    <p v-else class="empty">{{ q ? '没有匹配的集合。' : '还没有集合。' }}</p>
  </div>

  <!--
    表单：@submit.prevent 阻止默认的页面刷新，然后调 createCollection。
    因为按钮是 type="submit"，在输入框里按回车也会触发同一条路径。
  -->
  <form class="section" @submit.prevent="createCollection">
    <div class="section-head">
      <h2>新建集合</h2>
    </div>
    <div class="field">
      <span>名称</span>
      <AppInput v-model="name" placeholder="例如：我的测试接口" aria-label="集合名称" />
    </div>
    <div class="field">
      <span>说明</span>
      <AppInput v-model="description" placeholder="可选" aria-label="集合说明" />
    </div>
    <button class="btn" type="submit">创建集合</button>
  </form>
</template>
