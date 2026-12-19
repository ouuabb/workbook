<template>
  <div class="panel">
    <h3>用户 {{ $route.params.id }} 的帖子</h3>
    <p>这段内容由嵌套子路由渲染在 UserView 的 router-view 中。</p>
  </div>
</template>

<script>
export default {
  name: 'UserPostsView',
}
</script>
