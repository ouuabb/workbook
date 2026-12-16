<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-8.4 · 动态组件与 keep-alive</p>
      <h1>动态组件与 keep-alive</h1>
      <p class="hint">
        用 <code>&lt;component :is="current"&gt;</code> 切换设置页，再用
        <code>&lt;keep-alive :include="[...]"&gt;</code> 缓存组件实例。
      </p>

      <nav class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.name"
          type="button"
          :class="{ active: current === tab.name }"
          @click="current = tab.name"
        >
          {{ tab.label }}
        </button>
      </nav>

      <!-- TODO：把下面的占位文案替换成：
           <keep-alive :include="['GeneralSettings', 'DataSettings']">
             <component :is="current" />
           </keep-alive>
      -->
      <p class="muted">动态组件待实现（当前：{{ current }}）</p>
    </section>
  </main>
</template>

<script>
import GeneralSettings from './components/GeneralSettings.vue'
import DataSettings from './components/DataSettings.vue'

export default {
  name: 'DynamicComponentKeepAliveExercise',
  components: { GeneralSettings, DataSettings },
  data() {
    return {
      current: 'GeneralSettings',
      tabs: [
        { name: 'GeneralSettings', label: '通用' },
        { name: 'DataSettings', label: '数据' },
      ],
    }
  },
}
</script>

<style scoped>
.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.tabs .active {
  color: #fff;
  background: #222;
}
</style>
