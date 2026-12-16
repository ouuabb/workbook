<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.5 · 表单绑定</p>
      <h1>v-model 与表单控件</h1>
    </header>
    <section class="panel">
      <p><input v-model="form.name" type="text" placeholder="集合名称" /></p>
      <p><input v-model="form.timeout" type="number" min="0" placeholder="超时毫秒" /></p>
      <p>
        <select v-model="form.method">
          <option value="GET">GET</option>
          <option value="POST">POST</option>
        </select>
      </p>
      <!-- TODO 3：给复选框加上 v-model="form.followRedirect" -->
      <p><label><input type="checkbox" /> 跟随重定向</label></p>
      <!-- TODO 4：给两个复选框都加上 v-model="tags"，value 分别用 a / b -->
      <p>
        <label><input type="checkbox" value="a" /> 启用 A</label>
        <label><input type="checkbox" value="b" /> 启用 B</label>
      </p>
      <pre>form：{{ form }}</pre>
      <pre>tags：{{ tags }}（timeout 类型：{{ typeof form.timeout }}）</pre>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      form: { name: '', timeout: 30000, method: 'GET', followRedirect: true }
      // TODO 4：在这里声明 tags: []
    }
  }
}
</script>
