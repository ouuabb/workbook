<template>
  <section class="panel">
    <header class="panel-head">
      <slot name="header">
        <h3>面板</h3>
      </slot>
      <!-- TODO 阶段 7：在这里增加 actions 具名插槽，并在 StudyBoard 使用。 -->
    </header>

    <div class="panel-body">
      <!-- 默认插槽同时把 count 回传给父组件，属于作用域插槽。 -->
      <slot :count="count"></slot>
    </div>

    <footer v-if="$slots.footer" class="panel-foot">
      <slot name="footer"></slot>
    </footer>
  </section>
</template>

<script setup>
/**
 * 阶段 7 / 工作流：把重复的面板抽成可复用组件
 *
 * 现有 header/default/footer 三个插槽先保留，作为可运行的参照。
 *
 * 你要完成（在保留现有插槽的前提下）：
 * 1. 新增一个具名插槽 actions，放在 header 右侧。
 * 2. 在 StudyBoard 的“练习清单”面板里使用 #actions，显示任务数量或按钮。
 * 3. 说明 default 插槽为什么是作用域插槽：它把 count 回传给父组件。
 *
 * 验收：不改页面结构就能在任意 Panel 上增加操作区；default 作用域数据可用。
 */
defineProps({
  count: {
    type: Number,
    default: 0
  }
})
</script>
