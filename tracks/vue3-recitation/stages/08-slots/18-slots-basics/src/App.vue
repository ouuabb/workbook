<script setup>
import { ref } from 'vue'
import PanelCard from './PanelCard.vue'

const items = ref(['Vue', 'Vite', 'Pinia'])
const showFooter = ref(false)
const parentTitle = ref('父级标题 A')

function toggleParentTitle() {
  parentTitle.value = parentTitle.value === '父级标题 A' ? '父级标题 B' : '父级标题 A'
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3R-8.1 · 插槽</p>
      <h1>插槽</h1>
      <p class="hint">
        默认插槽、具名插槽和作用域插槽把内容与数据的控制权分给父子双方。
      </p>
      <PanelCard :items="items">
        <!-- TODO 3：在下面的 footer 模板中填“父级页脚”，给内容加 class="slot-highlight"（showFooter 为 true 时才会传入 footer 插槽） -->
        <!-- 提示：把这个 footer 模板保持写在这里（默认和 header 之前），观察页面输出位置仍由子组件出口决定 -->
        <template v-if="showFooter" #footer>
          <!-- 待实现：用 class="slot-highlight" 的 span 显示“父级页脚” -->
        </template>

        <!-- TODO 2：默认插槽用解构方式接收 items 和 count，显示“共 count 项：items.join(' / ')”，给内容加 class="slot-highlight" -->
        <template #default="{ items, count }">
          <!-- 待实现：显示共几项和用 / 连接的条目名称 -->
        </template>

        <!-- TODO 2：header 插槽用整个作用域对象接收，显示 slotProps.title 和“插槽练习”，并显示 items 是否未暴露（header 只显式绑定了 title）；给内容加 class="slot-highlight parent-slot-label" -->
        <template #header="slotProps">
          <!-- 待实现：显示标题和“插槽练习”，再显示“items 是否未暴露：”并根据 slotProps.items 是否为 undefined 显示“是”或“否” -->
        </template>
      </PanelCard>
      <div class="row">
        <button type="button" @click="showFooter = !showFooter">切换 footer</button>
      </div>

      <h2>直接写在组件标签里的顶层内容</h2>
      <p class="hint">
        子组件标签内直接写的顶层内容会进入默认插槽，并在父组件作用域里读取父组件数据。
      </p>
      <!-- TODO 6：直接在本组件标签内写顶层内容（不要包在 template 里），显示 parentTitle 并放一个调用 toggleParentTitle 的按钮；给这段内容加 class="slot-highlight" -->
      <PanelCard></PanelCard>
    </section>
  </main>
</template>

<style scoped>
.parent-slot-label {
  font-weight: 700;
  text-decoration: underline;
}
</style>
