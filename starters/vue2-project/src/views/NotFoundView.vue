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
/*

 * ── 阅读复盘：404 页 ───────────────────────────────────────
 * 404 页看似简单，但它承担“路由兜底 + 错误解释 + 回到安全区”
 * 三个职责，是路由配置是否完整的试金石。
 *
 * 【1】为什么会走到这里
 * 两种路径：a) 用户输入了不存在的地址，命中 router 的 '*'；
 * b) 路由守卫发现集合/请求不存在，主动 next({ name: 'not-found',
 * query: { from, reason } })。第二种会把原始路径带过来。
 *
 * 【2】query 的展示
 * from 显示用户原本想去的地址，reason 显示原因（collection-missing /
 * request-missing）。不要直接把 query 拼进 innerHTML，模板插值
 * 会转义，避免 XSS。
 *
 * 【3】返回按钮的策略
 * 优先“返回上一页”（$router.back()），没有历史时回首页。
 * 直接 push 首页会丢掉用户的来路；但 back 在直接打开 404 时
 * 可能退出站点，所以用 window.history.length 判断。
 *
 * 【4】为什么不用 alert
 * 404 是页面级状态，应该可被书签、可刷新、可分享；alert 是一次性
 * 弹窗，刷新就没了，也无法让用户复制地址。
 *
 * 【5】meta.title
 * 路由 meta.title = '页面不存在'，afterEach 统一写 document.title。
 * 404 页不需要自己改标题，否则会和守卫重复。
 *
 * 【6】样式
 * 大号 404 数字用装饰性字体，正文保持可读；按钮组在窄屏换行。
 * 错误页不应该炫技到影响“回到首页”这个主要动作。
 *
 * 【7】常见错误：通配路由放在最前面
 * routes 数组按顺序匹配，'*' 必须最后；放在前面会吞掉所有路由。
 * 本项目的 '*' 在数组末尾，且 /404 命名路由在它之前。
 *
 * 【8】常见错误：守卫里 next('/404') 造成循环
 * 如果 /404 本身也经过 beforeEach，且守卫逻辑再次判定“不存在”，
 * 就会无限重定向。守卫里对 to.name === 'not-found' 直接放行。
 *
 * 【9】测试建议
 * 1）访问 /definitely-not-found，应显示 404；
 * 2）访问不存在的集合 id，应带 from/reason 跳到 404；
 * 3）点“返回上一页”应回到来源页；
 * 4）刷新 404 页仍显示 404（history 模式需服务器 fallback）。
 *
 * 【10】与其它文件的关系
 * router/index.js 定义 '*' 与 /404；AppShell 提供导航；
 * 本页只做展示。阅读顺序：router 的 routes 末尾 -> 本页模板。


 * ── 进阶追问：404 的边界 ───────────────────────────────────
 * Q1：404 应该返回 HTTP 404 吗？
 * A：SPA 的 index.html 通常由服务器以 200 返回；真正的 404 状态码
 * 需要 SSR/边缘配置。前端 404 页只负责体验，不改变网络状态码。
 *
 * Q2：为什么带 from 参数？
 * A：用户能看到自己原本想访问的地址，方便检查拼写；也方便客服
 * 定位。from 只用于展示，不要拿它做重定向（开放重定向风险）。
 *
 * Q3：reason 要不要暴露内部细节？
 * A：只暴露枚举（collection-missing/request-missing），不要放
 * 堆栈或 id 列表；避免信息泄露。
 *
 * Q4：返回上一页会不会回到另一个 404？
 * A：可能；所以按钮文案写“返回上一页”，并额外提供“回首页”。
 * 不要假设 history 一定可用。
 *
 * Q5：通配路由要不要保留 query/hash？
 * A：to.fullPath 已经包含；重定向时用 fullPath 而不是 path，
 * 否则 query 丢失。
 *
 * Q6：如何测试？
 * A：直接访问未知路径、访问不存在集合、从详情页删除集合后
 * 确认跳转；三种来源的文案都应正确。

 */
</script>
