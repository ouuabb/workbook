<template>
  <div class="empty" :class="{ 'empty-with-slot': hasDefaultSlot }">
    <span v-if="icon" class="empty-icon" aria-hidden="true">{{ icon }}</span>
    <p class="empty-title">{{ title }}</p>

    <!--
      默认插槽：父级想放按钮/链接时直接写内容；不写则回落到 hint 文案。
      $slots.default 是编译后的插槽函数集合，用布尔转换判断“有没有传”。
    -->
    <slot>
      <p v-if="hint" class="empty-hint">{{ hint }}</p>
    </slot>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   空状态占位组件；$slots 判断插槽是否存在；scoped 样式的边界。
 * API / 语法最小用法：
 *   <EmptyState title="暂无历史" hint="发送一次请求后这里会出现记录">
 *     <AppButton @pressed="replay">重放第一条</AppButton>
 *   </EmptyState>
 * 在数据流里起什么作用：
 *   它只接收展示文本，不参与数据流；真正决定“为什么空”的逻辑在父级视图里。
 * 常见错误：
 *   1. 用 `v-if="$slots.default"` 包住 <slot>：插槽内容会被渲染两次或直接消失；
 *   2. 在父级用 v-if 隐藏空状态，却在子级又判断一遍：两个判断条件不一致时出现空白区域；
 *   3. 在 scoped 样式里选父级类名（如 .page .empty）：父级元素没有本组件的 scope 属性，选不中。
 * 相关文件：
 *   src/components/ResponsePanel.vue、src/views/HistoryView.vue、src/views/CollectionsView.vue。
 * 阅读顺序：
 *   src/components/AppPanel.vue → 本文件 → src/views/CollectionsView.vue。
 */

export default {
  name: 'EmptyState',

  props: {
    icon: {
      type: String,
      default: '◌'
    },

    title: {
      type: String,
      required: true
    },

    hint: {
      type: String,
      default: ''
    }
  },

  computed: {
    // TODO [阶段 8 · 组件通信] @todo VUE3-8.1.4
    // 目标：用 this.$slots 判断父级是否传入默认插槽，并据此调整内边距
    // 输入：父级是否在 <EmptyState> 内写了默认插槽内容
    // 输出：hasDefaultSlot 布尔值，模板根节点 class 出现 empty-with-slot
    // 验收：不传插槽时显示 hint 文案、无 empty-with-slot；传了 <AppButton> 时插槽内容出现且多出底部内边距
    // 提示：Vue 2 的 $slots.default 是 VNode 数组或 undefined，用 Boolean() 转换；不要用它 v-if 整个 <slot>，否则插槽内容会消失
    // 占位：固定返回 false，插槽照常渲染但内边距不调整。
    hasDefaultSlot() {
      return false
    }
  }
}
</script>

<style scoped>
/*
 * @card VUE3-10.2.2 scoped 样式：Vue 2 与 Vue 3 的 scoped 原理相同——编译时给元素加 data-v-xxx 属性，
 * 并把选择器改写成 `.empty[data-v-xxx]`。区别在于 Vue 3 支持 :deep()/::v-deep 的新写法；
 * Vue 2.7 同时支持 ::v-deep 与 :deep()。本样式只作用于本组件的根元素，不会影响父级布局。
 */
.empty {
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  background: var(--bg-subtle);
}

/* 有默认插槽（通常是操作按钮）时，底部多留一点空间，避免按钮贴边。 */
.empty-with-slot {
  padding-bottom: 22px;
}
</style>
