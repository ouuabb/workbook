<script>
export default {
  name: 'ResultPanel',
  props: {
    result: { type: String, default: '' }
  },
  data() {
    return {
      autoScrolled: false
    }
  },
  computed: {
    lines() {
      return this.result ? this.result.split('\n') : []
    }
  },
  watch: {
    result() {
      this.autoScrolled = false
    }
  },
  updated() {
    // TODO：result 有内容且 autoScrolled 为 false 时，调用 scrollToBottom()，再把 autoScrolled 置为 true。
  },
  methods: {
    scrollToBottom() {
      const el = this.$refs.body
      if (el) el.scrollTop = el.scrollHeight
    }
  }
}
</script>

<template>
  <div ref="body" class="panel" style="max-height: 140px; overflow: auto; margin-top: 16px">
    <p v-if="!lines.length" class="hint">暂无日志</p>
    <div v-for="(line, index) in lines" :key="index">{{ line }}</div>
  </div>
</template>
