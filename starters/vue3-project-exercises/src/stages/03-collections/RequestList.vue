<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 本文件职责：请求列表：接收请求数组，用作用域插槽把“操作”交给父级。
 * 本阶段目标：用 Pinia 管理集合，完成列表、搜索、创建、删除与集合详情。
 * 关键知识点：Setup Store、getters、actions、storeToRefs、路由参数、作用域插槽
 * 阅读顺序：collections.js → CollectionsView.vue → CollectionDetailView.vue → RequestList.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 *
 */

import { RouterLink } from 'vue-router'

defineProps({
  collectionId: { type: String, required: true },
  requests: { type: Array, default: () => [] },
})
</script>

<template>
  <ul v-if="requests.length" class="list">
    <li v-for="request in requests" :key="request.id" class="list-item">
      <div class="list-main">
        <RouterLink
          class="list-title"
          :to="{
            name: 'request-detail',
            params: { collectionId, requestId: request.id },
          }"
        >
          {{ request.name }}
        </RouterLink>
        <span class="list-meta">
          <span class="method-tag">{{ request.method }}</span>
          {{ request.url }}
        </span>
      </div>
      <div class="list-side">
        <!-- 作用域插槽：父级能拿到当前 request，再决定放什么操作。 -->
        <slot name="actions" :request="request">
          <RouterLink
            :to="{
              name: 'request-detail',
              params: { collectionId, requestId: request.id },
            }"
          >
            编辑
          </RouterLink>
        </slot>
      </div>
    </li>
  </ul>
  <p v-else class="empty">这个集合还没有请求。</p>
</template>
