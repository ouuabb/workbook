<script>
import MyInput from './MyInput.vue'

export default {
  name: 'App',
  components: { MyInput },
  data() {
    return {
      name: 'Vue 2',
      count: 2,
      invalid: false
    }
  },
  computed: {
    passedCount() {
      return this.invalid ? 'two' : this.count
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.2 · props 校验</p>
      <h1>props 的声明、类型与校验</h1>
      <p class="hint">props 的 type、default 与 validator 是写给使用者的契约；开发环境会针对错误传参给出警告。</p>
      <MyInput v-model="name" :count="passedCount" label="用户名" />
      <div class="row">
        <label>count：<input v-model.number="count" type="number" style="width: 90px" /></label>
        <label><input v-model="invalid" type="checkbox" /> 传入非法 count</label>
      </div>
      <p class="value">父组件 name：{{ name }} · count：{{ count }} · 实际传值：{{ passedCount }}</p>
    </section>
  </main>
</template>
