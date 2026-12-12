<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">页面不存在</h2>
        <p class="page-subtitle">地址没有匹配到任何路由，或者目标数据已经被删除。</p>
      </div>
    </div>

    <AppPanel>
      <div class="empty">
        <div class="empty-icon">404</div>
        <h3 class="empty-title">走到路由表外面了</h3>
        <p class="empty-hint">{{ reasonText }}</p>

        <div class="detail-grid" v-if="from || reason">
          <span class="detail-key">来源</span>
          <span class="detail-value mono cell-wrap">{{ from || '（直接输入或刷新）' }}</span>
          <span class="detail-key">原因码</span>
          <span class="detail-value mono">{{ reason || 'unknown' }}</span>
        </div>

        <div class="row" style="justify-content: center">
          <AppButton variant="primary" @pressed="goDashboard">回到仪表盘</AppButton>
          <AppButton variant="ghost" @pressed="goBack">返回上一页</AppButton>
          <AppButton variant="ghost" @pressed="$router.push({ name: 'collections' })">打开集合列表</AppButton>
        </div>
      </div>
    </AppPanel>

    <AppPanel title="404 是怎么来的" desc="路由守卫与通配路由的配合">
      <ol class="stack tiny">
        <li>访问 /collections/nope：集合详情路由的 beforeEnter 找不到集合，调用 next({ name: 'not-found', query: { ... } })。</li>
        <li>访问 /definitely-not-found：没有具体路由匹配，落到最后的 `*` 通配路由。</li>
        <li>两者都渲染本组件；URL 里保留原因码，刷新后仍能解释“为什么到这里”。</li>
      </ol>
      <template #footer>
        <router-link class="route-note" :to="{ name: 'dashboard' }">返回仪表盘 →</router-link>
      </template>
    </AppPanel>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   404 页：读取路由 query 解释“为什么到这里”，以及“回上一页”与“回首页”的区别。
 * API / 语法最小用法：
 *   this.$route.query.from / this.$route.query.reason
 *   this.$router.go(-1) // 走浏览器历史
 *   this.$router.push({ name: 'dashboard' }) // 新增一条历史
 * 在数据流里起什么作用：
 *   路由守卫或通配路由 → 带 query 跳转到这里 → 本页只读 $route，不写 store。
 * 常见错误：
 *   1. 用 window.location.href 返回：整页刷新，Vue Router 历史栈丢失；
 *   2. go(-1) 在直接打开 404 时回到外部站点或空白页；所以主按钮用“回仪表盘”，返回上一页只是辅助；
 *   3. 把原因写死在组件 data 里：刷新或从另一个入口进来时显示错误的解释。
 * 相关文件：
 *   src/router/index.js、src/views/CollectionsView.vue、src/components/EmptyState.vue。
 * 阅读顺序：
 *   src/router/index.js → 本文件 → src/views/DashboardView.vue。
 */
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'

const REASON_TEXT = {
  'missing-collection': '集合不存在：可能被删除，或地址里的 collectionId 拼错了。',
  'missing-request': '请求不存在：它可能已被删除，或地址里的 requestId 拼错了。',
  'unknown-route': '路由表里没有这个地址。检查一下路径，或从仪表盘重新进入。'
}

export default {
  name: 'NotFoundView',

  components: { AppPanel, AppButton },

  computed: {
    from() {
      return this.$route.query.from || ''
    },

    reason() {
      return this.$route.query.reason || ''
    },

    reasonText() {
      return REASON_TEXT[this.reason] || REASON_TEXT['unknown-route']
    }
  },

  methods: {
    goDashboard() {
      this.$router.push({ name: 'dashboard' })
    },

    goBack() {
      // 直接刷新打开的 404 没有“上一页”，此时回退到仪表盘。
      if (window.history.length > 1) {
        this.$router.go(-1)
      } else {
        this.$router.push({ name: 'dashboard' })
      }
    }
  }
}
</script>
