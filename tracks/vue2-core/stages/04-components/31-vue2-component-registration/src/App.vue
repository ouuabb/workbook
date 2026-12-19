<script>
import MyLayout from './MyLayout.vue'

export default {
  name: 'App',
  components: { MyLayout },
  data() {
    return {
      count: 0
    }
  },
  methods: {
    onAction() {
      this.count += 1
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.10 · 组件注册</p>
      <h1>全局组件与局部组件</h1>
      <p class="hint">AppButton 将在 main.js 中全局注册；MyLayout 只在当前 App 的 components 中局部注册。</p>
      <MyLayout title="局部注册的布局">
        <div class="row">
          <AppButton label="全局按钮 A" @action="onAction" />
          <AppButton label="全局按钮 B" @action="onAction" />
        </div>
        <p class="value">收到 action 次数：{{ count }}</p>
      </MyLayout>
    </section>
  </main>
</template>
