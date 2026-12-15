<template>
  <div class="empty-state">
  <!--
    $attrs 是什么：父组件写在 <EmptyState> 上的
    id、role、aria-label、class 等**没有被 props 声明**的属性，会收集到 $attrs 里，
    并在默认 inheritAttrs 行为下自动合并到下面这个根元素上。调用方因此可以像用原生
    元素一样给它加语义属性，而组件本身不必为每个属性都开一个 prop。
  -->

    <p class="empty-state__icon" aria-hidden="true">{{ icon }}</p>
    <p class="empty-state__title">{{ title }}</p>
    <p v-if="hint" class="empty-state__hint">{{ hint }}</p>
    <div v-if="$slots.default" class="empty-state__action">
      <slot />
    </div>
  </div>
</template>

<script setup>
/**
 * 本文件教什么：
 *   1. $attrs 是什么：props 之外「顺路传下来」的属性集合。
 *   2. $attrs 为什么不是响应式状态：它是每次渲染重建的普通对象，不能拿来当数据源。
 *   3. 空态组件如何同时支持「文案」与「一个操作按钮」（默认插槽）。
 * API / 语法最小用法：
 *   ```vue
 *   <EmptyState id="history-empty" role="status" title="还没有记录" hint="发送一次请求就会出现在这里" />
 *   ```
 * 在数据流里起什么作用：
 *   纯展示。所有列表页在「0 条数据」时都用它，保证空态文案与留白一致；
 *   它不读 store，也不触发任何副作用。
 * 常见错误：
 *   1. 想通过 `$attrs.title = 'x'` 改标题 → $attrs 每次渲染重建，改了也不触发更新。
 *   2. 声明了 title prop 又指望 class 落到根元素以外的节点 → 属性只会落在根元素。
 *   3. 在子组件里 `this.$parent.xxx` 直接读父状态 → 绕过约定，父组件改结构就断。
 * 相关文件：
 *   src/components/AppButton.vue（v-bind="$attrs" 的手动透传对照）、
 *   src/views/HistoryView.vue / CollectionsView.vue（使用方）。
 * 阅读顺序：
 *   AppButton.vue（inheritAttrs:false）→ EmptyState.vue（默认继承）→ KeyValueEditor.vue。
 */
defineProps({
  // 必填：空态一定要说清楚「哪里空、下一步做什么」。
  title: { type: String, required: true },
  hint: { type: String, default: '' },
  icon: { type: String, default: '◇' },
})

// ---------------------------------------------------------------------------
// 本文件保留实现的知识卡（对照参考版阅读）
// @card VUE3-7.3.4 — $attrs 是每次渲染重建的普通对象快照，只在模板里透传，不能当响应式状态用
// ---------------------------------------------------------------------------
</script>
