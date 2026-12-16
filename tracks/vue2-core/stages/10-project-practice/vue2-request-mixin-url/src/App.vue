<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE2-10.3 · 请求 mixin 与 URL 组装</p>
      <h1>请求 mixin 与 URL 组装</h1>
      <p class="hint">
        修改下面的输入，观察 mixin 中的 <code>buildUrl</code> 如何组装 URL。
      </p>
      <label class="field">userId：<input v-model="variables.userId" /></label>
      <label class="field">keyword：<input v-model="keyword" /></label>
      <p class="label">组装结果：</p>
      <pre class="preview">{{ previewUrl || '（待实现）' }}</pre>
      <p class="label">已有 ? 的地址：</p>
      <pre class="preview">{{ existingQueryUrl || '（待实现）' }}</pre>
      <p class="label">未命中的变量：</p>
      <pre class="preview">{{ unknownVariableUrl || '（待实现）' }}</pre>
    </section>
  </main>
</template>

<script>
import requestRunner from './mixins/requestRunner'

export default {
  name: 'RequestMixinUrlExercise',
  mixins: [requestRunner],
  data() {
    return {
      variables: { userId: '42', version: 'v2' },
      keyword: 'a&b',
    }
  },
  computed: {
    previewUrl() {
      return this.buildUrl('https://api.example.com/', '/users/{{userId}}/posts', {
        page: 2,
        keyword: this.keyword,
        empty: '',
      })
    },
    existingQueryUrl() {
      return this.buildUrl('https://api.example.com/search?type=post', '', { page: 1 })
    },
    unknownVariableUrl() {
      return this.buildUrl('https://api.example.com', '/users/{{missing}}', {})
    },
  },
}
</script>

<style scoped>
.field {
  display: block;
  margin-bottom: 10px;
  color: #555;
}

input {
  margin-left: 6px;
  padding: 6px 8px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

.label {
  margin: 16px 0 6px;
  color: #555;
}

.preview {
  margin: 0;
  padding: 10px 12px;
  background: #f6f6f6;
  border-radius: 6px;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
