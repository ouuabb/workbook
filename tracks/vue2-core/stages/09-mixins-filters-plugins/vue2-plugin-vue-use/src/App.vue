<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-9.4 · 插件与 Vue.use</p>
      <h1>插件与 Vue.use</h1>
      <p class="hint">
        插件在 <code>new Vue</code> 之前通过 <code>Vue.use</code> 安装，向所有实例提供
        <code>$notify</code> 与 <code>v-focus</code>。
      </p>
      <p class="value">插件状态：<strong>{{ pluginReady ? '已安装' : '未安装' }}</strong></p>
      <input v-focus v-model="draft" placeholder="页面加载后应自动聚焦" />
      <div class="actions">
        <button type="button" :disabled="!pluginReady" @click="send">发送通知</button>
      </div>
      <ul v-if="messages.length" class="messages">
        <li v-for="(item, index) in messages" :key="index">{{ item }}</li>
      </ul>
    </section>
  </main>
</template>

<script>
export default {
  name: 'PluginVueUseExercise',
  data() {
    return {
      draft: '',
      messages: [],
    }
  },
  computed: {
    pluginReady() {
      return typeof this.$notify === 'function'
    },
  },
  methods: {
    send() {
      this.$notify('通知已发送')
    },
  },
}
</script>

<style scoped>
.actions {
  margin-top: 12px;
}

.messages {
  margin: 16px 0 0;
  padding-left: 20px;
  line-height: 1.8;
}
</style>
