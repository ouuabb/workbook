<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-3.6 · watch 基础</p>
      <h1>watch 的基本用法</h1>
    </header>
    <section class="panel">
      <p>
        当前请求：{{ requestId }}
        <button @click="requestId = requestId === 'req-1' ? 'req-2' : 'req-1'">切换请求</button>
      </p>
      <p><input v-model="draftUrl" placeholder="输入草稿 URL" /></p>
      <p>dirty：{{ dirty }}（改 URL 后应变为 true）</p>
      <p>日志：{{ log.join(' | ') || '（暂无）' }}</p>
      <p>临时监听日志：{{ tempLog || '（暂无）' }}</p>
      <button @click="startTempWatch">启动临时监听（TODO 3）</button>
      <button @click="stopTempWatch">停止临时监听（TODO 4）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      requestId: 'req-1',
      draftUrl: '',
      dirty: false,
      log: [],
      tempLog: '',
      stopTemp: null
    }
  },
  watch: {
    requestId(nextId, previousId) {
      // TODO 1：记录切换日志并重置 dirty
    },
    draftUrl() {
      // TODO 2：把 dirty 设为 true
    }
  },
  methods: {
    startTempWatch() {
      // TODO 3：注册 this.$watch('draftUrl', ...) 并保存取消函数
    },
    stopTempWatch() {
      // TODO 4：调用取消函数并置空
    }
  }
}
</script>
