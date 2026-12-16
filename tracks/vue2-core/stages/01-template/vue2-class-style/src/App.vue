<template>
  <main class="page">
    <header>
      <p class="eyebrow">VUE2-1.3 · class 与 style</p>
      <h1 :style="titleStyle">class 与 style 绑定</h1>
    </header>
    <section class="panel">
      <!-- TODO 1、2：给下面这个 div 加上 :class 对象与数组语法 -->
      <div class="nav">导航项（当前 isActive={{ isActive }} / isCompact={{ isCompact }} / isDark={{ isDark }}）</div>
      <p>当前 class 列表：{{ classList }}</p>
      <button @click="isActive = !isActive">切换高亮</button>
      <button @click="isCompact = !isCompact">切换紧凑</button>
      <button @click="isDark = !isDark">切换深色</button>
    </section>
  </main>
</template>

<script>
export default {
  name: 'App',
  data() {
    return {
      isActive: true,
      isCompact: false,
      isDark: false,
      themeColor: '#2f6fed'
    }
  },
  computed: {
    classList() {
      return ['nav', this.isActive ? 'active' : '', this.isCompact ? 'nav--compact' : '', this.isDark ? 'nav--dark' : '']
        .filter(Boolean)
        .join(' ')
    },
    titleStyle() {
      // TODO 3：改成返回对象 { color: this.isActive ? this.themeColor : '' }
      return {}
    }
  }
}
</script>
