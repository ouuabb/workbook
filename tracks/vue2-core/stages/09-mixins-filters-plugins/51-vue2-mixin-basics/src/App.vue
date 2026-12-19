<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-9.1 · 混入 mixin 基础</p>
      <h1>混入 mixin 基础</h1>
      <p class="hint">
        组件通过 <code>mixins: [toastMixin]</code> 获得 toast 状态与 <code>notify()</code> 方法。
      </p>
      <p class="value">当前提示：<strong>{{ toastMessage || '（无）' }}</strong></p>
      <p class="muted">提示类型：{{ toastType }}</p>
      <div class="actions">
        <button type="button" @click="save">保存并通知</button>
        <button type="button" @click="clearToast">清除提示</button>
      </div>
    </section>
  </main>
</template>

<script>
import toastMixin from './mixins/toastMixin'

export default {
  name: 'MixinBasicsExercise',
  mixins: [toastMixin],
  methods: {
    save() {
      this.notify('已保存', 'success')
    },
  },
}
</script>

<style scoped>
.actions {
  display: flex;
  gap: 8px;
}
</style>
