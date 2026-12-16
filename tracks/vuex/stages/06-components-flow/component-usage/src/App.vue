<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUEX-6.1 · 组件里怎么用 Vuex</p>
      <h1>组件里怎么用 Vuex</h1>
    </header>
    <section class="panel">
      <p>昵称（mapState）：{{ nickname }}</p>
      <p>问候语（mapGetters）：{{ greeting }}</p>
      <p>模板直接读取 $store.state.nickname：{{ $store.state.nickname }}</p>
      <label>
        本地草稿（组件 data，不直接改 state）：
        <input v-model="draft" />
      </label>
      <button @click="save">保存到 store</button>
    </section>
  </main>
</template>

<script>
import { mapState, mapGetters } from 'vuex'

export default {
  name: 'App',
  data() {
    return {
      draft: this.$store.state.nickname,
    }
  },
  computed: {
    // TODO: 用 mapState 映射 nickname
    // TODO: 用 mapGetters 映射 greeting
  },
  methods: {
    save() {
      // TODO: 通过 this.$store.commit('SET_NICKNAME', this.draft) 保存草稿（不要直接给 state 赋值）
    },
  },
}
</script>

<style scoped>
.page { max-width: 640px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
button { margin-right: 0.5rem; }
</style>
