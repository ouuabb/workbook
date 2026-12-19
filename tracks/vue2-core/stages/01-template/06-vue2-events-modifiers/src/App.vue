<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.6 · 事件处理</p>
      <h1>事件处理与修饰符</h1>
    </header>
    <section class="panel">
      <form @submit.prevent="submit">
        <!-- TODO 1：给输入框加上 @keyup.enter="submit" 与 @keyup.esc="reset" -->
        <input v-model="keyword" type="search" placeholder="搜索关键词" />
        <button type="submit">提交</button>
      </form>
      <button @click="trackOnce">已记录 {{ onceCount }} 次（TODO 2：加 .once）</button>
      <p>submitted：{{ submitted.join(' | ') || '（空）' }}</p>
      <div class="box" @click="outer += 1">
        外层点击：{{ outer }} 次
        <p>
          <!-- TODO 3：给内层按钮加上 .stop -->
          <button @click="inner += 1">内层按钮（inner={{ inner }}）</button>
        </p>
      </div>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return { keyword: '', submitted: [], onceCount: 0, outer: 0, inner: 0 }
  },
  methods: {
    submit() {
      // TODO 4：把 keyword.trim() 追加到 submitted（空字符串可以忽略）
    },
    reset() {
      this.keyword = ''
    },
    trackOnce() {
      this.onceCount += 1
    }
  }
}
</script>
