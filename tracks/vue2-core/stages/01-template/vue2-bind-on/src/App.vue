<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.2 · 指令绑定</p>
      <h1>v-bind 与 v-on</h1>
    </header>
    <section class="panel">
      <!-- TODO 1：把 disabled="loading" 改成 :disabled="loading" -->
      <!-- TODO 2：补上 :title="sendTitle" -->
      <!-- TODO 3：给按钮同时加上 @click="onSend" 与 @keyup.enter="onSend" -->
      <button class="btn" disabled="loading" v-bind="buttonAttrs">发送请求</button>
      <p>已点击：{{ clicks }} 次</p>
      <p>按钮上的 data-role：{{ buttonAttrs['data-role'] }}</p>
      <button @click="loading = !loading">切换 loading（当前 {{ loading }}）</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      loading: false,
      clicks: 0,
      method: 'GET',
      buttonAttrs: { type: 'button', 'data-role': 'send' }
      // TODO 2：在这里补上 sendTitle
    }
  },
  methods: {
    onSend() {
      // TODO 3：让 clicks 加 1
    }
  }
}
</script>
