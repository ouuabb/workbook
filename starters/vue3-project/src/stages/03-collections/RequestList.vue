<script setup>
/**
 * 阶段 03-collections · 集合与请求列表
 *
 * 【本文件在教什么】
 * 1. 一个“纯展示组件”长什么样：只接收 props，不读 Pinia、不读路由，因此可以放在任何页面里。
 * 2. 作用域插槽（scoped slot）：子组件把当前行的 request 通过 `<slot :request="request">` 交出去，
 *    父组件用 `#actions="{ request }"` 接收，再决定每行右侧放什么按钮。
 *    这里是“父组件决定内容、子组件决定位置”的典型例子。
 * 3. 插槽的默认内容（fallback）：父组件没传 #actions 时，显示一个默认的“编辑”链接。
 *
 * 【API 最小用法】
 *   子组件：
 *     <slot name="actions" :request="request">默认内容</slot>
 *   父组件：
 *     <RequestList :requests="list">
 *       <template #actions="{ request }">{{ request.name }}</template>
 *     </RequestList>
 *   不传插槽时，默认内容自动生效——这是“可选定制”的常用手法。
 *
 * 【在本项目的数据流】
 *   CollectionDetailView 把 collection.requests（computed）传进来
 *     → 本组件只负责渲染 method/url，链接指向命名路由 request-detail
 *     → 右侧操作区由父级通过 #actions 定制（当前是“去工作台发送”，默认是“编辑”）
 *   注意本组件不修改 requests：props 只读，删除/编辑都应调用父级或 store 的 action。
 *
 * 【常见错误】
 *   1. 在子组件里 `props.requests.push(...)`：能跑，但违背单向数据流，数据来源会变得难以追踪；
 *      而且父组件传入的可能是 computed（只读），改它会直接报错。
 *   2. 以为 `#actions` 一定是函数：它是插槽内容；需要每行数据时用解构写法 `#actions="{ request }"`。
 *   3. 忘了写默认内容：父组件不传插槽时那一列就空了，列表看起来像“坏了”。
 *   4. v-for 的 key 用下标：请求删除后行顺序变化，复用错实例，输入框里的临时状态会串行。
 *   5. 在列表里直接拼 `/collections/${id}/requests/${requestId}`：
 *      路径一改就全挂；用命名路由 + params，路由表是唯一真相。
 *   6. `default: []` 直接写：数组/对象类型的 prop 默认值必须用工厂函数 `() => []`，否则所有实例共享同一个数组。
 *
 * 【阅读顺序】
 *   CollectionDetailView.vue（谁传的 requests）→ 本文件（渲染 + 插槽）
 *   → 对照 02-workbench/AppPanel.vue（具名插槽，不带数据）和 08-settings/OptionsApiLab.vue（另一种父子通信）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *   - [Vue 3 的 props 如何实现父传子](https://cordis.234.wiki/notes/029e04bd-fca5-4a11-893c-39e9e2df8c3d)
 *   - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 */

/*
 * 知识卡片（会重复出现）
 *
 * slot 是组件内部的内容占位；具名插槽分配位置，作用域插槽把子组件数据交给父组件渲染。
 * props 是父组件传给子组件的数据，子组件只读。
 * 插槽里写的内容算“父组件的内容”，所以能访问父组件的变量，而不是子组件的。
 */

import { RouterLink } from 'vue-router'

defineProps({
  // 集合 id 只用于拼 request-detail 的路由参数，本组件不拿它去查 store。
  collectionId: { type: String, required: true },
  // 默认值用工厂函数：每个实例拿到各自的空数组，避免共享引用。
  requests: { type: Array, default: () => [] },
})
</script>

<template>
  <!-- 有请求才渲染列表；没有时走下面的空态，两者互斥。 -->
  <ul v-if="requests.length" class="list">
    <!-- :key 用 request.id（store 里由 uid 生成），保证删除中间项时不会复用错行。 -->
    <li v-for="request in requests" :key="request.id" class="list-item">
      <div class="list-main">
        <!--
          命名路由 + params：
          `:to="{ name: 'request-detail', params: { collectionId, requestId: request.id } }"`
          等价于手拼 `/collections/${collectionId}/requests/${request.id}`，
          但路径由 09-router/index.js 决定，改路径不用改组件。
        -->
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
          <!-- method-tag 是样式类，只是让 GET/POST 看起来像标签。 -->
          <span class="method-tag">{{ request.method }}</span>
          <!-- 这里显示的是草稿 URL（可能含 {{baseUrl}}），因为集合里存的就是模板值。 -->
          {{ request.url }}
        </span>
      </div>
      <div class="list-side">
        <!-- 作用域插槽：父级能拿到当前 request，再决定放什么操作。 -->
        <!-- 父组件没传 #actions 时，使用下面的默认内容（一个编辑链接）。 -->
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
