<script setup>
/**
 * NotFoundView.vue —— 404 兜底页
 *
 * 1. 本文件教什么
 *    路由匹配不到任何记录时，渲染这个页面；同时演示模板插值会把内容当纯文本处理（HTML 转义），
 *    所以把「用户输入的路径」直接打印出来是安全的。
 * 2. 这些 API 的最小用法
 *    useRoute() 拿当前路由对象；useRouter().push('/') 跳回首页。
 * 3. 本文件在数据流里起什么作用
 *    它是路由表的最后一条（path: '/:pathMatch(.*)*'），不读写任何 store。
 * 4. 常见错误
 *    - 用 v-html 输出路径，等于把用户输入当 HTML 执行（XSS）。
 *    - 404 路由写成 path: '*'，在 Vue Router 4 里不再支持，必须用 :pathMatch(.*)*。
 * 5. 相关文件
 *    ../router/index.js（catch-all 路由）、../components/EmptyState.vue
 * 6. 阅读顺序
 *    先看 router 最后一条路由的写法，再回来看这里如何展示未匹配路径。
 */
// ────────────────────────────────────────────────────────────
// 本文件精读：404 页
// 一句话：把「转错了」变成「知道错在哪、怎么回去」
// ────────────────────────────────────────────────────────────
//
// 【一、为什么需要 404 页】
// 1. dev server 对任意路径都返回 index.html（history 模式），
//    所以未匹配的路由只能由前端兜底。
// 2. 没有兜底路由时，Vue Router 会警告并渲染空白。
// 3. 这里还把错误路径显示出来，帮助排查手误。
//
// 【二、状态】
// - route：useRoute 拿到当前路由。
// - router：useRouter 用于编程式导航。
// - path：computed(() => route.fullPath)。
//   用 computed 而不是 route.fullPath 直接读，
//   保证刷新或前进后退时都拿到最新值。
//
// 【三、模板】
// 1. 大号 404 标题 + 提示语。
// 2. 当前路径用 {{ path }} 插值展示。
//   注意：Vue 插值是纯文本转义，不会把路径当 HTML 执行，
//   这也是演示「插值 vs v-html」的天然例子。
// 3. 两个按钮：回工作台、返回上一页。
//
// 【四、函数】
// - goHome()：router.push('/')，最确定的出口。
// - goBack()：history.length > 1 才执行 router.back()，
//   否则直接跳首页。为什么判断？
//   直接打开 404 链接时没有上一页，back() 可能离开站点。
//
// 【五、反例】
// 反例一：用 v-html 展示路径
//   问题：路径来自用户输入，等于 XSS 入口。
// 反例二：goBack 不判断 history.length
//   问题：新标签页直接访问时会退出站点或无效。
// 反例三：404 页放在 App 里手写判断
//   问题：路由层已经能统一处理，分散判断会遗漏。
//
// 【六、练习】
// 1. 在 404 页加「搜索已有请求」的入口。
// 2. 展示 route.matched 的长度，观察未匹配路由的样子。
// 3. 试试把 path 改成 v-html，看看会发生什么（仅本地实验）。
//
// ────────────────────────────────────────────────────────────

import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'

const route = useRoute()
const router = useRouter()

/**
 * @impl VUE3-10.1.1 这里实现了模板插值的语义：模板里的 {{ path }} 输出的是「文本」而不是 HTML，
 * Vue 会把 < > & 等字符转义后写进 DOM，所以哪怕用户访问的是 /<script>alert(1)
 * 这种路径，页面上也只会原样显示这段字符（不会被当成脚本执行）。
 * 反过来，想让内容当 HTML 解析必须用 v-html，而它正是 XSS 的主要入口，
 */
const path = computed(() => route.fullPath)

function goHome() {
  router.push('/')
}

function goBack() {
  // 直接打开 404 链接时没有上一页，历史栈为空就回首页。
  if (window.history.length > 1) router.back()
  else goHome()
}
</script>

<template>
  <div class="not-found">
    <p class="not-found__code">404</p>
    <h1 class="not-found__title">这个地址没有对应的页面</h1>
    <p class="not-found__path">
      你访问的是：<code>{{ path }}</code>
    </p>
    <p class="not-found__hint">
      它被当作普通文本渲染出来了，没有变成 HTML——这就是模板插值的转义行为。
    </p>
    <div class="not-found__actions">
      <AppButton variant="primary" @click="goHome">回到工作台</AppButton>
      <AppButton variant="ghost" @click="goBack">返回上一页</AppButton>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding: 72px 16px;
  text-align: center;
}

.not-found__code {
  margin: 0;
  font-size: 56px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: var(--primary);
}

.not-found__title {
  margin: 0;
  font-size: 20px;
}

.not-found__path code {
  padding: 2px 8px;
  border-radius: 6px;
  background: var(--surface-2);
  font-family: var(--mono);
  word-break: break-all;
}

.not-found__hint {
  margin: 0;
  max-width: 460px;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.7;
}

.not-found__actions {
  margin-top: 12px;
  display: flex;
  gap: 10px;
}
</style>
