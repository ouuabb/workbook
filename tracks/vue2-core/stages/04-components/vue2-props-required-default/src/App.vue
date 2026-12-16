<script>
import ChildPanel from './ChildPanel.vue'

export default {
  name: 'App',
  components: { ChildPanel },
  data() {
    return {
      passTitle: true,
      tone: 'info'
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.3 · 默认值与必填</p>
      <h1>props 的默认值与必填</h1>
      <p class="hint">必填项缺失、类型不符或校验失败时，Vue 会在开发环境提示；默认值让组件在不传参时也能工作。</p>
      <ChildPanel :title="passTitle ? '面板标题' : undefined" :tone="tone" :actions="['保存', '取消']" />
      <div class="row">
        <label><input v-model="passTitle" type="checkbox" /> 传入 title</label>
        <label>tone：<select v-model="tone"><option value="info">info</option><option value="warn">warn</option><option value="danger">danger</option></select></label>
      </div>
    </section>
  </main>
</template>
