<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-8.2 · 具名插槽</p>
      <h1>具名插槽</h1>
      <p class="hint">
        子组件用 <code>&lt;slot name="header"&gt;</code> 声明具名出口，父组件用
        <code>&lt;template v-slot:header&gt;</code> 填充。
      </p>

      <CardPanel title="环境变量">
        <template v-slot:header>
          <h2>环境变量</h2>
        </template>
        <p>共 {{ variables.length }} 项</p>
        <ul>
          <li v-for="item in variables" :key="item">{{ item }}</li>
        </ul>
        <template v-slot:footer>
          <button type="button" @click="save">保存</button>
        </template>
      </CardPanel>

      <CardPanel title="无页脚的面板">
        <p>这个面板没有传 footer 插槽。</p>
      </CardPanel>

      <p v-if="savedCount > 0" class="muted">已保存 {{ savedCount }} 次</p>
    </section>
  </main>
</template>

<script>
import CardPanel from './components/CardPanel.vue'

export default {
  name: 'SlotNamedExercise',
  components: { CardPanel },
  data() {
    return {
      variables: ['BASE_URL', 'TIMEOUT'],
      savedCount: 0,
    }
  },
  methods: {
    save() {
      this.savedCount += 1
    },
  },
}
</script>

<style scoped>
h2 {
  margin: 0;
  font-size: 18px;
}
</style>
