<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-9.2 · mixin 的合并规则</p>
      <h1>mixin 的合并规则</h1>
      <p class="hint">
        组件与 mixin 都定义了 <code>data.loading</code>、<code>source</code>、<code>created</code>、
        <code>reset</code> 与 <code>watch.loading</code>。
      </p>
      <p class="value">
        source：<strong>{{ source }}</strong>，loading：<strong>{{ loading }}</strong>
      </p>
      <div class="actions">
        <button type="button" @click="toggleLoading">切换 loading</button>
        <button type="button" @click="reset">调用 reset</button>
      </div>
      <h2>执行日志</h2>
      <ol class="logs">
        <li v-for="(entry, index) in logs" :key="index">{{ entry }}</li>
      </ol>
    </section>
  </main>
</template>

<script>
import loadingMixin from './mixins/loadingMixin'

export default {
  name: 'MixinMergeRulesExercise',
  mixins: [loadingMixin],
  data() {
    return {
      loading: false,
      source: 'component',
    }
  },
  created() {
    // TODO 2：向 this.logs 追加 'component created'
  },
  methods: {
    toggleLoading() {
      this.loading = !this.loading
    },
    reset() {
      // TODO 3：向 this.logs 追加 'component reset'，并把 this.loading 设为 false（若原为 true，会触发两边 watch 的 false 日志，这是预期行为）
    },
  },
  watch: {
    loading(value) {
      this.logs.push(`component watch: ${value}`)
    },
  },
}
</script>

<style scoped>
.actions {
  display: flex;
  gap: 8px;
}

h2 {
  margin: 24px 0 8px;
  font-size: 16px;
}

.logs {
  margin: 0;
  padding-left: 20px;
  line-height: 1.8;
}
</style>
