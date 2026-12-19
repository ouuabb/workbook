<script>
import MyLayout from './MyLayout.vue'

export default {
  name: 'App',
  components: { MyLayout },
  data() {
    return {
      show: true
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.2 · mounted</p>
      <h1>mounted 与 DOM 就绪</h1>
      <p class="hint">mounted 时真实 DOM 已经插入页面，适合读取尺寸、聚焦和绑定外部事件。</p>
      <div class="row">
        <button @click="show = !show">{{ show ? '隐藏布局' : '显示布局' }}</button>
      </div>
      <MyLayout v-if="show" />
    </section>
  </main>
</template>
