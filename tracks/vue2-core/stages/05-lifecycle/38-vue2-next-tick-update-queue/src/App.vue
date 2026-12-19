<script>
export default {
  name: 'App',
  data() {
    return {
      keyword: '',
      showResult: false,
      result: '',
      beforeHeight: 0,
      afterHeight: 0
    }
  },
  methods: {
    async showAndMeasure() {
      // TODO：
      // 先把 result 设为一段较长文本，并令 showResult = true；
      // 记录 await 之前的 beforeHeight；
      // await this.$nextTick() 后读取 this.$refs.resultBox 的 offsetHeight，
      // 最后聚焦 this.$refs.search。
      // 注意：$nextTick 之前 resultBox 可能还不存在。
    },
    hideResult() {
      this.showResult = false
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-5.7 · $nextTick</p>
      <h1>$nextTick 与更新队列</h1>
      <p class="hint">状态改完不代表 DOM 已更新；要操作新元素，请等到 $nextTick。</p>
      <div class="row">
        <input ref="search" v-model="keyword" placeholder="测量后这里获得焦点" />
        <button @click="showAndMeasure">显示并测量</button>
        <button @click="hideResult">隐藏结果</button>
      </div>
      <p class="value">beforeHeight：{{ beforeHeight }} · afterHeight：{{ afterHeight }}</p>
      <div
        v-if="showResult"
        ref="resultBox"
        class="value"
        style="height: 120px; overflow: auto"
      >
        {{ result }}
      </div>
    </section>
  </main>
</template>
