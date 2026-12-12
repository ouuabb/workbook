<template>
  <span class="method-badge" :class="`method-badge--${tone}`" :title="`HTTP ${method.toUpperCase()}`">
    {{ label }}
  </span>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. computed 是什么：由 props 派生出的只读值，依赖变化时自动重算。
 *   2. 把「方法名 → 颜色 / 文案」这类映射从模板表达式里搬到脚本，模板保持干净。
 * API / 语法最小用法：
 *   ```vue
 *   <RequestMethodBadge :method="request.method" />
 *   ```
 * 在数据流里起什么作用：
 *   纯展示。集合详情、请求详情、历史列表三处都用它渲染方法标签；
 *   颜色由方法语义决定（GET 读取、POST 新建、DELETE 删除），读代码时一眼可辨。
 * 常见错误：
 *   1. 在模板里写 `method === 'GET' ? 'ok' : method === 'POST' ? ...` 的嵌套三元 → 难读且无缓存。
 *   2. 用 `props.method.toLowerCase()` 直接拼 class 却忘了大写输入的情况 → 颜色对不上。
 *   3. 每次渲染都调用一个函数计算 → 方法调用没有缓存，computed 有。
 * 相关文件：
 *   src/styles.css（.method-badge--get/post/put/patch/delete）、
 *   src/views/CollectionDetailView.vue、src/views/HistoryView.vue（使用方）。
 * 阅读顺序：
 *   components/RequestMethodBadge.vue → stores/history.js（computed 缓存）。
 */
import { computed } from 'vue'

const props = defineProps({
  // 缺省 GET：调用方忘传时也不会渲染出空白标签。
  method: { type: String, default: 'GET' },
})

/**
 * @impl VUE3-3.1.1 这里实现了 computed 是什么：`tone` 是完全由 props.method 派生的只读值，
 * 方法名一变（比如从 GET 切成 POST），tone 自动重算，模板里的 class 随之更新，
 * 不需要 watch、也不需要手动调用任何函数。
 */
const tone = computed(() => {
  const name = props.method.toUpperCase()
  if (name === 'DELETE') return 'delete'
  if (name === 'POST') return 'post'
  if (name === 'PUT') return 'put'
  if (name === 'PATCH') return 'patch'
  return 'get'
})

// 第二个派生值：显示用的大写方法名。与 tone 分开，避免一个 computed 同时管两件事。
const label = computed(() => props.method.toUpperCase())
</script>
