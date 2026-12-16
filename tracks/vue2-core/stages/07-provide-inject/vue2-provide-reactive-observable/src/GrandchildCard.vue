<script>
export default {
  name: 'GrandchildCard',
  // TODO：声明 inject: ['themeStore', 'setTheme']，
  // 并添加 computed.themeText 返回 themeStore.theme。
  computed: {
    themeText() {
      return '未注入'
    }
  }
}
</script>

<template>
  <div>
    <p class="value">GrandchildCard 当前主题：{{ themeText }}</p>
    <!-- TODO：添加按钮，点击调用 setTheme，在 light 和 dark 间切换。 -->
  </div>
</template>
