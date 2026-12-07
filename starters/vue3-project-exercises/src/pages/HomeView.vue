<script setup>
// TODO 阶段 02：请求工作台
//
// 这一页是本项目的主流程。参考版路径：
// starters/vue3-project/src/pages/HomeView.vue
//
// 目标：
// 1. 用 reactive 管理请求草稿（method、url、params、headers、body）。
// 2. 用 ref 管理响应、loading、response。
// 3. 用 computed 拼出替换了 {{baseUrl}} 的实际 URL。
// 4. 用 watch 监听路由 query，实现历史重放。
// 5. 用 watchEffect 修改 document.title。
// 6. 用 onMounted 聚焦 URL 输入框；用模板 ref 调 AppInput.focus()。
// 7. 用 useRequestRunner 发送、取消、显示耗时。
// 8. 发送成功后写入历史，并允许保存到集合。
//
// 先只把页面骨架跑起来，再逐条实现。不要一次写完。
</script>

<template>
  <div class="page-head">
    <h1>请求工作台</h1>
    <p class="lead">这是练习版。先读 README 和 docs/stages.md，再按 TODO 实现本页。</p>
  </div>

  <div class="section">
    <p class="empty">
      当前页还没有实现。先完成阶段 02 的第 1 条：让 method、URL 和发送按钮出现。
    </p>
    <p class="hint">
      参考版：<code>starters/vue3-project/src/pages/HomeView.vue</code>。
      不要直接复制整页；先自己写，卡住 20 分钟再看。
    </p>
  </div>
</template>
