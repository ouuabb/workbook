<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：集合详情：路由参数、添加请求、请求列表。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：查询链路和作用域插槽已给好，新增/删除请求留成 TODO；卡住 20 分钟再对照参考版。
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 03（集合详情）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：路由参数 → props → store 查询 的只读链路，以及“在父级决定插槽内容”。
 *
 * 本页输入：props.collectionId（由路由 props:true 传入）；collections store。
 * 本页输出：集合详情、请求列表；addRequest / removeCollection 两个 action 调用。
 *
 * 已给好的结构（读，不要重写）：
 *   - defineProps 的类型与 required；
 *   - toRef(props, 'collectionId')：把 prop 变成 ref，后面 watch / action 都能用；
 *   - collection / requests 两个 computed：这是“路由参数 → store”的派生链；
 *   - <RequestList> 的 #actions 作用域插槽。
 *
 * 你要补的 2 个位置：
 *   1. addRequest()：无输入、无返回值。调用
 *        collectionsStore.addRequest(collectionId.value, {
 *          name: '新请求', method: 'GET', url: '{{baseUrl}}/posts/1',
 *          headers: [{ key: 'Accept', value: 'application/json' }], body: '',
 *        })
 *      返回 null 时直接 return；否则 toast + router.push 到 request-detail。
 *   2. removeCollection()：先确认，再 removeCollection(collectionId.value)，
 *      toast 后 router.push({ name: 'collections' })，避免停在已删除的页面。
 *
 * 验收：
 *   - /collections/:id 直接刷新仍能显示集合；集合不存在时显示“集合不存在。”；
 *   - 点“新建请求”后地址变成 /collections/:collectionId/requests/:requestId；
 *   - 删除集合后回到列表，历史里属于该集合的记录也被清掉（需要你在 collections.js 的 removeCollection 里接好）；
 *   - 请求列表右侧的“去工作台发送”来自作用域插槽，不是 RequestList 内部写死。
 *
 * 常见错误：
 *   - 用 useRoute().params 又忘了响应参数变化（这里用 props，父级路由会传新值）；
 *   - addRequest 后手动 router.push 拼字符串，name/params 不匹配会 404；
 *   - 删除前不 confirm，或删除后还留在详情页；
 *   - 在模板里写 collection.requests.length 却没处理 collection 为 undefined。
 *
 * 参考版：starters/vue3-project/src/stages/03-collections/CollectionDetailView.vue
 * ────────────────────────────────────────────────────────────
 */

import { computed, toRef } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import RequestList from './RequestList.vue'
import { useCollectionsStore } from './collections.js'
import { useToast } from '../07-feedback/useToast.js'

const props = defineProps({
  collectionId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

const collectionId = toRef(props, 'collectionId')
const collection = computed(() => collectionsStore.byId(collectionId.value))
const requests = computed(() => collection.value?.requests ?? [])

// TODO 阶段 03：新建请求并跳到详情。
// 输入：无；输出：无返回值。具体字段见文件头“练习指导”第 1 条。
function addRequest() {
  // 在这里实现
}

// TODO 阶段 03：删除当前集合。
// 输入：无；输出：无返回值。注意确认、toast、跳回列表三件事。
function removeCollection() {
  // 在这里实现
}
</script>

<template>
  <div v-if="collection">
    <p class="hint"><RouterLink to="/collections">← 返回集合</RouterLink></p>
    <div class="page-head">
      <h1>{{ collection.name }}</h1>
      <p class="lead">{{ collection.description || '没有说明。' }}</p>
    </div>

    <div class="detail-meta">
      {{ requests.length }} 个请求 · 集合 id：<code>{{ collection.id }}</code>
    </div>

    <div class="actions" style="margin-bottom: 16px">
      <button class="btn" type="button" @click="addRequest">新建请求</button>
      <button class="btn danger" type="button" @click="removeCollection">删除集合</button>
    </div>

    <RequestList :collection-id="collectionId" :requests="requests">
      <!-- 作用域插槽拿到 request，再决定右侧操作。 -->
      <template #actions>
        <RouterLink to="/">去工作台发送</RouterLink>
      </template>
    </RequestList>
  </div>
  <p v-else class="empty">集合不存在。</p>
</template>
