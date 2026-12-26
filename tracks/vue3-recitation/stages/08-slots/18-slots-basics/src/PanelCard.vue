<script setup>
// TODO 4：从 vue 引入 useSlots，用它取得本次渲染收到的插槽集合来替换下面的占位对象
// 不要放进 computed 或长期保存解构结果，$slots 不是响应式数据
const slots = {}

defineProps({
  items: { type: Array, default: () => [] },
  title: { type: String, default: '面板标题' },
})
</script>

<template>
  <div class="panel-card scoped-box">
    <header>
      <!-- TODO 1：在这里声明名为 header 的具名插槽，向插槽显式绑定 title 作用域数据，并写后备内容“默认标题” -->
    </header>
    <div>
      <!-- TODO 1：在这里声明默认插槽，向插槽显式绑定 items 和 items 的长度两个作用域数据，并写后备内容“默认内容” -->
    </div>
    <footer>
      <!-- TODO 1：在这里声明名为 footer 的具名插槽，并写后备内容“默认页脚” -->
      <!-- TODO 5：根据 $slots 中 footer 是否存在分别显示“传入了 footer”和“没有传入 footer”（用 v-if / v-else） -->
    </footer>
    <p class="value">useSlots 检查：header {{ slots.header ? '有' : '无' }}，footer {{ slots.footer ? '有' : '无' }}</p>
  </div>
</template>

<style scoped>
.scoped-box {
  border: 1px dashed #9aa0a6;
  border-radius: 10px;
  padding: 12px;
}

:slotted(.slot-highlight) {
  background: #fff3cd;
  padding: 0 4px;
  border-radius: 4px;
}
</style>
