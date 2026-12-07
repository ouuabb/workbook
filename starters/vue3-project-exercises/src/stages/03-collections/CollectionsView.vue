<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合列表：query 搜索、创建和删除。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：页面结构、状态和函数签名已经给好，搜索/创建/删除留成 TODO；卡住 20 分钟再对照参考版。
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * Pinia 的 storeToRefs 只把 state 和 getter 转成 ref。
 * action 是函数，不能从 storeToRefs 里拿，仍然要写 collectionsStore.addCollection()。
 * 修改集合列表时不要直接改 store 内部数组，走 action。
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 03（输入 / 输出 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：把“地址栏 query”当成筛选条件的唯一来源，并用 Pinia action 增删集合。
 *
 * 本页输入：route.query.q（string | undefined）；collections store 的 state。
 * 本页输出：过滤后的列表、新建的集合、被删除的集合、地址栏 q 参数。
 *
 * 你要补的 5 个位置（其余已给好）：
 *   1. filtered 的 computed getter：输入 collections.value + q.value，输出 Array。
 *      规则：q 去空格转小写；为空返回全部；否则 name 或 description 包含关键字。
 *   2. watch(() => route.query.q, ...)：地址栏 → 输入框，空值转成空字符串；
 *   3. watch(q, ...)：输入框 → 地址栏，用 router.replace，空字符串写成 undefined；
 *   4. createCollection()：调用 store action，成功后 toast.show(...) 并跳集合详情；
 *   5. removeCollection(collection)：确认后调用 store action，再 toast.show(...)。
 *
 * 验收：
 *   - 输入关键字，列表实时减少，地址栏变成 ?q=xxx；刷新后筛选仍在；
 *   - 清空关键字后恢复全部，地址栏没有 q；
 *   - 创建空名称会被拦截；创建成功跳到 /collections/:collectionId；
 *   - 删除前有 confirm，删除后列表少一项、请求计数同步减少。
 *
 * 常见错误：
 *   - const { collections } = store 直接解构，列表不响应（必须 storeToRefs）；
 *   - 两个 watch 互相写导致死循环（写 query 前先判断值是否真的变了）；
 *   - delete 后只改本地数组，没有走 action，localStorage 不更新；
 *   - 用 index 当 :key，删除后行状态错位。
 *
 * 参考版：starters/vue3-project/src/stages/03-collections/CollectionsView.vue
 * ────────────────────────────────────────────────────────────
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
const { collections } = storeToRefs(store)

const q = ref(String(route.query.q || ''))
const form = reactive({ name: '', description: '' })
const { name, description } = toRefs(form)

// TODO 阶段 03：按关键字过滤集合。
// 输入：collections.value、q.value；输出：Array<collection>。
// 现在返回全部只是占位，补完后“搜索”才会真的生效。
const filtered = computed(() => {
  return collections.value
})

// TODO 阶段 03：地址栏 → 输入框。刷新、后退时都要能恢复筛选。
watch(
  () => route.query.q,
  (value) => {
    // q.value = String(value || '')
  },
)

// TODO 阶段 03：输入框 → 地址栏。用 replace，避免每敲一个字都多一条历史。
watch(q, (value) => {
  // router.replace({ query: { ...route.query, q: value.trim() || undefined } })
})

// 首次进入时把 query 读进输入框；这一行已经写好，体会“地址栏是唯一来源”。
onMounted(() => {
  q.value = String(route.query.q || '')
})

// TODO 阶段 03：创建集合。
// 输入：无；输出：无返回值。
// 分支：name 去空格为空 → toast.show('集合名不能为空', 'warn') 并 return；
//       否则 store.addCollection(name.value, description.value) → 清空表单 →
//       toast → router.push({ name: 'collection-detail', params: { collectionId } })。
function createCollection() {
  // 在这里实现
}

// TODO 阶段 03：删除集合。
// 输入：collection 对象；输出：无返回值。
// 步骤：window.confirm 确认 → store.removeCollection(collection.id) → toast.show('集合已删除')。
function removeCollection(collection) {
  // 在这里实现
}
</script>

<template>
  <div class="page-head">
    <h1>集合</h1>
    <p class="lead">把同一类请求放在一起。集合和请求都保存在本地。</p>
  </div>

  <div class="toolbar">
    <label>
      搜索
      <AppInput v-model="q" placeholder="按名称或说明筛选" aria-label="搜索集合" />
    </label>
    <span class="hint">{{ filtered.length }} / {{ collections.length }} 个集合</span>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>全部集合</h2>
      <span class="hint">共 {{ store.requestCount }} 个请求</span>
    </div>

    <ul v-if="filtered.length" class="list">
      <li v-for="collection in filtered" :key="collection.id" class="list-item">
        <div class="list-main">
          <RouterLink
            class="list-title"
            :to="{ name: 'collection-detail', params: { collectionId: collection.id } }"
          >
            {{ collection.name }}
          </RouterLink>
          <span class="list-meta">
            {{ collection.requests.length }} 个请求
            <template v-if="collection.description"> · {{ collection.description }}</template>
          </span>
        </div>
        <div class="list-side">
          <button class="btn ghost" type="button" @click="removeCollection(collection)">删除</button>
        </div>
      </li>
    </ul>
    <p v-else class="empty">{{ q ? '没有匹配的集合。' : '还没有集合。' }}</p>
  </div>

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
