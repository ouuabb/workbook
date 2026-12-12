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
    // @impl VUE3-8.1.4 Vue 2 对应写法是 this.$slots.default：Vue 3 的 useSlots() 返回插槽对象（在模板里也可用
    // $slots），Vue 2 的 $slots 是同样的“插槽名 → VNode 数组”映射。区别在于：
    // Vue 2 的 $slots 在渲染时读取最可靠，且没有 $slots.default 时值为 undefined；
    // Vue 3 的 slots 默认值是函数，判断方式通常是 Boolean(slots.default)。
    // 本 computed 只用于调整内边距，不用于决定是否渲染 <slot>（那会吞掉插槽内容）。
    hasDefaultSlot() {
      return Boolean(this.$slots.default)
    }
  }
}
/*

 * ── 阅读复盘：空状态 ───────────────────────────────────────
 * 空状态不是“没数据时随便显示一句话”，它要解释“为什么空”
 * 以及“下一步做什么”。
 *
 * 【1】props
 * icon 是装饰性 emoji/字符；title 是主文案（必填）；hint 是补充说明。
 * 主文案必须能独立表达状态，hint 不能承载关键信息。
 *
 * 【2】默认插槽
 * 放行动按钮（新建/清除筛选/返回）。空状态没有行动，用户就卡住了。
 *
 * 【3】为什么 icon 用 aria-hidden
 * 装饰性图标不应被屏幕阅读器读出；如果图标本身承载语义，
 * 应该用文字或 aria-label。
 *
 * 【4】样式
 * .empty 居中、限制 hint 宽度；不要用大插图占据整个屏幕，
 * 空状态是过渡，不是目的地。
 *
 * 【5】常见错误：所有空状态用同一句“暂无数据”
 * 用户分不清是“还没创建”“筛选没结果”还是“加载失败”；
 * 三种情况必须三套文案。
 *
 * 【6】测试建议
 * 1）不传默认插槽时只显示文案；
 * 2）长 hint 应换行且不溢出；
 * 3）图标不参与可访问性树。

 */
</script>

<style scoped>
/*
 * @impl VUE3-10.2.2 scoped 样式：Vue 2 与 Vue 3 的 scoped 原理相同——编译时给元素加 data-v-xxx 属性，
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
