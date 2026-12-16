<script>
import AppButton from './AppButton.vue'

export default {
  name: 'App',
  components: { AppButton },
  data() {
    return {
      disabled: false,
      loading: false,
      actionCount: 0,
      clickCount: 0,
      logs: []
    }
  },
  methods: {
    onAction(payload) {
      this.actionCount += 1
      this.logs.unshift('action @ ' + payload.at)
    },
    onClick() {
      this.clickCount += 1
      this.logs.unshift('click')
    }
  }
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-4.5 · 自定义事件</p>
      <h1>自定义事件与 $emit</h1>
      <p class="hint">子组件用 $emit 向父组件抛事件；父组件监听的是事件名，而不是直接调用子组件方法。</p>
      <div class="row">
        <AppButton :disabled="disabled" :loading="loading" @action="onAction" @click="onClick" />
        <label><input v-model="disabled" type="checkbox" /> 禁用</label>
        <label><input v-model="loading" type="checkbox" /> 加载中</label>
      </div>
      <p class="value">action：{{ actionCount }} 次 · click：{{ clickCount }} 次</p>
      <ul>
        <li v-for="(log, index) in logs.slice(0, 5)" :key="index">{{ log }}</li>
      </ul>
    </section>
  </main>
</template>
