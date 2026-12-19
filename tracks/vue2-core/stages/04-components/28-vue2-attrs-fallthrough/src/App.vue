<script>
import MyInput from './MyInput.vue'

export default {
  name: 'App',
  components: { MyInput },
  data() {
    return {
      focusCount: 0
    }
  },
  methods: {
    onFocus() {
      this.focusCount += 1
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.7 · $attrs</p>
      <h1>$attrs 与透传属性</h1>
      <p class="hint">父组件写在组件上的非 prop 属性会进入 $attrs；监听器进入 $listeners。子组件可以把它们转发给内部元素。</p>
      <MyInput
        placeholder="请输入邮箱"
        autocomplete="email"
        class="outer"
        @focus="onFocus"
      />
      <p class="value">focus 次数：{{ focusCount }}</p>
    </section>
  </main>
</template>
