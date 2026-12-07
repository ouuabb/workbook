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

/*
 * 练习指导 · 阶段 03（本文件已完成，是“作用域插槽”的样板）
 *
 * 本文件练什么：列表组件只负责排版，右侧操作由父级通过作用域插槽决定。
 *   输入：collectionId（拼链接用）、requests（父级过滤/查询后的数组）。
 *   输出：<ul class="list">；默认每行右侧是“编辑”，父级可用 #actions="{ request }" 覆盖。
 *
 * 作用域插槽的关键：<slot name="actions" :request="request"> 把当前行数据
 * 回传给父级；父级模板里写 #actions="{ request }" 就能拿到，不需要子组件知道
 * 父级要放编辑、删除还是“去工作台发送”。
 *
 * 验收：
 *   - 集合详情里每行都有“编辑”链接，点进 /collections/:cid/requests/:rid；
 *   - 集合详情页覆盖 #actions 后，右侧变成“去工作台发送”；
 *   - 空数组显示“这个集合还没有请求。”。
 *
 * 常见错误：
 *   - 在 RequestList 里写死删除按钮，父级无法按场景替换；
 *   - 作用域插槽忘了 :request，父级拿不到当前行；
 *   - 用 index 当 key，删除中间行后链接串行。
 *
 * 参考版：starters/vue3-project/src/stages/03-collections/RequestList.vue
 */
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
