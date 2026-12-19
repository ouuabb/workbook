<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.4 · 可写计算属性</p>
      <h1>可写 computed（getter/setter）</h1>
    </header>
    <section class="panel">
      <p>
        <label>
          主题
          <select v-model="theme">
            <option value="light">浅色</option>
            <option value="dark">深色</option>
          </select>
        </label>
      </p>
      <p>
        <label>
          超时（毫秒）
          <input v-model.number="timeout" type="number" min="0" />
        </label>
      </p>
      <p>storeTheme：{{ storeTheme }} · storeTimeout：{{ storeTimeout }}（{{ timeoutType }}）</p>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return { storeTheme: 'light', storeTimeout: 30000 }
  },
  computed: {
    theme: {
      get() {
        return this.storeTheme
      },
      set(value) {
        // TODO 1：把 value 写回 this.storeTheme（不要 self-assign this.theme）
      }
    },
    timeout: {
      get() {
        return this.storeTimeout
      },
      set(value) {
        // TODO 2：把 Number(value) || 0 写回 this.storeTimeout
      }
    },
    timeoutType() {
      return typeof this.timeout
    }
  }
}
</script>
