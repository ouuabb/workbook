<script>
import ChildLayout from './ChildLayout.vue'

export default {
  name: 'App',
  components: { ChildLayout },
  data() {
    return {
      overrideTheme: true
    }
  },
  provide() {
    return {
      'app:meta': {
        name: 'Vue2 Console',
        version: '2.0.0'
      },
      theme: 'light'
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-7.4 · inject 默认值与冲突</p>
      <h1>inject 的默认值、命名冲突与调试</h1>
      <p class="hint">最近祖先的 provide 优先；没有注入时 default 生效；对象默认值要用工厂函数。</p>
      <div class="row">
        <button @click="overrideTheme = !overrideTheme">
          {{ overrideTheme ? '移除 ChildLayout 的 provide 覆盖' : '恢复 ChildLayout 的 provide 覆盖' }}
        </button>
      </div>
      <ChildLayout :override-theme="overrideTheme" />
    </section>
  </main>
</template>
