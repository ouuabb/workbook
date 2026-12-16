<template>
  <section class="panel">
    <h2>首页</h2>
    <p>向下滚动找到不同区块，再测试锚点与前进/后退滚动。</p>
    <div style="height: 500px"></div>
    <h3 id="part-2" style="scroll-margin-top: 80px">第二部分</h3>
    <p>锚点目标在这里，scrollBehavior 可以带 80px 偏移滚动到它。</p>
    <router-link to="/long">去长页面</router-link>
    <div style="height: 800px"></div>
  </section>
</template>
