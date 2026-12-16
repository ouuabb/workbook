<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.1 · 模板语法</p>
      <h1>插值表达式与文本输出</h1>
    </header>
    <section class="panel">
      <p>标题：{{ title }}</p>
      <p>数量：{{ count }}，双倍：{{ count * 2 }}</p>
      <p>状态（TODO 4：改成三目表达式）：{{ loading ? '加载中…' : '已完成' }}</p>
      <p v-text="summary"></p>
      <!-- TODO 2：在下面这个 div 上用 v-html 渲染 rawHtml -->
      <div></div>
      <!-- TODO 1：属性里不能用 {{ url }}，改成 v-bind 写法 -->
      <p><a href="{{ url }}">查看文档</a></p>
      <button @click="loading = !loading">切换 loading</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      title: 'Vue 2 模板',
      count: 2,
      loading: false,
      summary: '共 3 个集合',
      rawHtml: '<strong>已保存</strong>',
      url: 'https://v2.cn.vuejs.org/'
    }
  }
}
</script>
