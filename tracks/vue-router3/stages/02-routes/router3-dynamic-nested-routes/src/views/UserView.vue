<template>
  <section class="panel">
    <h2>用户 {{ id }}</h2>
    <p>动态参数来自路由 props：<code>{{ id }}</code></p>
    <p>组件实例编号：<code>{{ instanceId }}</code><span class="hint">（在 /users/1 与 /users/2 之间切换时保持不变，说明实例被复用）</span></p>
    <p class="hint">下面是子路由出口：</p>
    <router-view />
  </section>
</template>

<script>
// 每次创建组件实例时递增，用来观察同一条动态路由切换时实例是否被复用。
let instanceCount = 0

export default {
  name: 'UserView',
  props: ['id'],
  data() {
    return { instanceId: ++instanceCount }
  },
}
</script>
