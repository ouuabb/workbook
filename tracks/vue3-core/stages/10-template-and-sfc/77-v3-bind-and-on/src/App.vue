<script setup>
import { ref } from 'vue'

const count = ref(0)
const target = ref('/history')
const lastEvent = ref('待实现')

function open(event) {
  // TODO：把 event.type 写进 lastEvent，并让 count 加 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.1.2 · v-bind 与 v-on</p>
      <h1>v-bind 与 v-on</h1>
      <p class="hint">用 : 绑定属性、用 @ 监听事件；链接点击用 .prevent 阻止跳转。</p>
      <!-- TODO：
        1. 给链接绑定 :href="target"
        2. 用 :class="{ active: count > 0 }" 切换高亮
        3. 用 @click.prevent="open" 监听点击并收到事件对象
        4. 用 :disabled="count === 0" 控制重置按钮
        5. 重置按钮用 @click="count = 0" 清零
      -->
      <a class="link" href="#" title="点击不跳转">已点击 {{ count }} 次</a>
      <p class="value">事件类型：<strong>{{ lastEvent }}</strong></p>
      <button type="button" disabled>重置</button>
    </section>
  </main>
</template>

<style scoped>
.link {
  color: inherit;
}
.link.active {
  font-weight: 700;
}
</style>
