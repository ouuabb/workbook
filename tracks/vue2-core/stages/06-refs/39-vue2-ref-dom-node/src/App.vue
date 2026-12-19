<script>
export default {
  name: 'App',
  data() {
    const lines = Array.from({ length: 12 }, (_, index) => '第 ' + (index + 1) + ' 行：Vue 2 的 ref 可以拿到真实 DOM 节点。')
    return {
      payload: lines.join('\n'),
      note: '暂无统计'
    }
  },
  methods: {
    selectAll() {
      // TODO：通过 this.$refs.payload 聚焦并 select()。
    },
    scrollToBottom() {
      // TODO：通过 this.$refs.payload 把 scrollTop 设为 scrollHeight。
    },
    showInfo() {
      // TODO：读取文本域的 value 长度，写入 this.note。
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-6.1 · ref 获取 DOM</p>
      <h1>ref 获取 DOM 节点</h1>
      <p class="hint">在普通元素上写 ref，$refs 里拿到的就是该 DOM 节点。</p>
      <textarea ref="payload" v-model="payload" style="min-height: 150px"></textarea>
      <div class="row">
        <button @click="selectAll">全选</button>
        <button @click="scrollToBottom">滚到底部</button>
        <button @click="showInfo">统计字符</button>
      </div>
      <p class="value">{{ note }}</p>
    </section>
  </main>
</template>
