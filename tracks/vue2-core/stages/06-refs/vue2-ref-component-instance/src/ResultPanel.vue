<script>
export default {
  name: 'ResultPanel',
  props: {
    result: { type: String, default: '' }
  },
  data() {
    return {
      refreshCount: 0
    }
  },
  computed: {
    lines() {
      return this.result ? this.result.split('\n') : []
    }
  },
  methods: {
    refresh() {
      this.refreshCount += 1
    },
    scrollToTop() {
      const el = this.$refs.content
      if (el) el.scrollTop = 0
    }
  }
}
</script>

<template>
  <div class="panel" style="margin-top: 16px">
    <p class="value">刷新次数：{{ refreshCount }}</p>
    <div ref="content" style="max-height: 120px; overflow: auto">
      <div v-for="(line, index) in lines" :key="index">{{ line }}</div>
    </div>
  </div>
</template>
