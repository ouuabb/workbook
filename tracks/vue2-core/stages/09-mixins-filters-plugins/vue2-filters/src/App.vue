<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-9.3 · 过滤器 filters</p>
      <h1>过滤器 filters</h1>
      <p class="hint">
        在插值里用管道把原始值交给全局过滤器 <code>formatDuration</code> 与 <code>formatBytes</code>。
      </p>
      <!-- TODO：把下面两个原始值分别通过 | formatDuration 和 | formatBytes 输出 -->
      <p class="value">耗时：<strong>{{ record.duration }}</strong></p>
      <p class="value">大小：<strong>{{ record.size }}</strong></p>
      <p class="muted">原始数据：{{ record }}</p>
      <button type="button" @click="nextRecord">换一条数据</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'FiltersExercise',
  data() {
    return {
      current: 0,
      records: [
        { duration: 1500, size: 2048 },
        { duration: 500, size: 512 },
        { duration: -1, size: 1048576 },
      ],
    }
  },
  computed: {
    record() {
      return this.records[this.current]
    },
  },
  methods: {
    nextRecord() {
      this.current = (this.current + 1) % this.records.length
    },
  },
}
</script>
