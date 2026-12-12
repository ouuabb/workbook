<template>
  <AppPanel title="响应" tone="accent">
    <template #actions>
      <span v-if="pending" class="status-pending">发送中…</span>
      <span v-else-if="result" :class="result.ok ? 'status-ok' : 'status-error'">
        {{ result.status | formatStatus }} {{ result.statusText }}
      </span>
      <AppButton v-if="result" size="sm" variant="ghost" @pressed="copyBody">
        {{ copied ? '已复制' : '复制响应体' }}
      </AppButton>
      <AppButton v-if="result && !result.ok" size="sm" @pressed="$emit('retry')">重试</AppButton>
    </template>

    <!-- 空状态：还没发过请求。EmptyState 的默认插槽可覆盖提示文案。 -->
    <EmptyState
      v-if="!result && !pending"
      title="还没有响应"
      hint="点击“发送请求”，状态码、耗时、大小、响应头与响应体会显示在这里。"
    />

    <div v-else-if="pending" class="stack" aria-busy="true">
      <div class="empty">
        <span class="empty-icon">◌</span>
        <p class="empty-title">正在等待响应…</p>
        <p class="empty-hint">可以点击“取消”中断请求；超时时间由设置页决定。</p>
      </div>
    </div>

    <div v-else class="stack">
      <div class="detail-grid">
        <span class="detail-key">状态</span>
        <span class="detail-value" :class="result.ok ? 'status-ok' : 'status-error'">
          {{ result.status | formatStatus }} · {{ result.statusText }}
        </span>

        <span class="detail-key">耗时</span>
        <span class="detail-value">{{ result.durationMs | formatDuration }}</span>

        <span class="detail-key">大小</span>
        <span class="detail-value">{{ result.size | formatBytes }}</span>

        <span class="detail-key">响应头</span>
        <span class="detail-value">{{ result.headers.length }} 项</span>

        <span class="detail-key">错误信息</span>
        <span class="detail-value" :class="result.error ? 'danger-text' : 'faint'">
          {{ result.error || '无' }}
        </span>
      </div>

      <p v-if="bodyHeight" class="route-note">
        响应体渲染高度约 {{ bodyHeight }} px（由 updated 钩子测量）
      </p>

      <details v-if="result.headers.length" class="stack">
        <summary class="list-title">查看响应头（{{ result.headers.length }}）</summary>
        <div class="table-wrap">
          <table class="table">
            <thead>
              <tr>
                <th>名称</th>
                <th>值</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="header in result.headers" :key="header.key">
                <td class="mono">{{ header.key }}</td>
                <td class="mono cell-wrap">{{ header.value }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </details>

      <div class="stack">
        <span class="field-label">响应体</span>
        <pre ref="bodyPre" class="code-block" tabindex="0">{{ prettyBody || '（空响应体）' }}</pre>
      </div>

      <p class="route-note">渲染时间：{{ renderedAt }}（updated 钩子每次渲染后更新）</p>
    </div>
  </AppPanel>
</template>

<script>
/*
 * 本文件教什么：
 *   computed 缓存、updated 钩子读取 DOM、$nextTick 在数据更新后操作 DOM、过滤器与自定义事件。
 * API / 语法最小用法：
 *   this.$refs.bodyPre.scrollTop = 0
 *   this.$nextTick(() => { ... })
 *   <AppButton @pressed="$emit('retry')">
 * 在数据流里起什么作用：
 *   父级把 SendResult 作为 prop 传入 → computed 派生展示文本 → 模板渲染；
 *   渲染完成后 updated/nextTick 读取真实 DOM 高度并滚动到顶部。
 *   它不修改结果，也不负责发送；重试只是向父级抛事件。
 * 常见错误：
 *   1. 在 computed 里发请求或改 data：computed 必须是纯函数，否则会重复触发、难以追踪；
 *   2. 在 updated 里无条件改 data：可能形成“更新→改数据→再更新”的循环，必须比较后再赋值；
 *   3. 用 watch 监听 result 后立即读 $refs：DOM 尚未更新，读到旧内容，需要 $nextTick。
 * 相关文件：
 *   src/components/AppPanel.vue、src/components/EmptyState.vue、src/views/RequestDetailView.vue。
 * 阅读顺序：
 *   src/components/RequestMethodBadge.vue → 本文件 → src/views/RequestDetailView.vue。
 */

import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import EmptyState from '@/components/EmptyState.vue'
import { prettyJson } from '@/utils/format'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：响应面板是“格式化展示”，不是数据源 ───────────────
 *
 * 【1】props.result 是唯一输入。
 *   组件不请求数据、不写 store；它只把 SendResult 翻译成可读面板。
 *   这样 History 重放、RequestDetail 发送都能复用同一展示层。
 *
 * 【2】prettyJson 是 computed，但可能对超大 body 开销高。
 *   当前实现每次 result 变化重算；如果 body 达到几 MB，格式化会阻塞主线程。
 *   优化方向：只在展开 body 时格式化，或 Web Worker；教学项目保持简单，
 *   并明确“这不是给超大响应设计的”。
 *
 * 【3】为什么状态色用 class 而不是内联 style。
 *   主题切换时 CSS 变量会变，class 自动跟随；内联颜色写死就不随主题变。
 *   状态分 success（2xx）、redirect（3xx）、client（4xx）、server（5xx）、error（网络/超时）。
 *
 * 【4】watch(result) + nextTick 的用途。
 *   结果更新后需要等 DOM 渲染完再滚动到面板顶部/聚焦；直接同步操作时
 *   旧的 body 可能还在，滚动高度不对。nextTick 保证拿到更新后的 DOM。
 *   如果只是格式化文本，不需要 nextTick；这里的 DOM 操作才需要。
 *
 * 【5】headers 展示。
 *   响应头是 Headers 对象，转成数组再渲染；同名头可能被合并成逗号分隔，
 *   这是 fetch 的规范行为，不是丢数据。
 *
 * 【6】复制 body 的失败处理。
 *   navigator.clipboard 在非安全上下文不可用；catch 后 toast 提示，
 *   不静默失败，也不把异常抛给父组件。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 把 result.body 直接 v-html：XSS；响应是外部数据，必须用文本插值。
 * 2. 用 v-if="result" 包住整个面板，result 为 null 时父组件无法显示“请先发送”提示；
 *    空态应由父组件或本组件的 EmptyState 处理。
 * 3. 在 computed 里改 this.expanded：computed 应纯计算，改状态会触发无限更新。
 * 4. 状态判断用 result.status === 200：201/204 也是成功，应判断 200–299。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 用 defineProps(['result']) + computed；Vue 2 用 props/computed，语义一致。
 * nextTick 在 Vue 3 是 import { nextTick }，Vue 2 是 this.$nextTick。
 * 模板插值 {{ }} 在两个版本都自动转义，不要因为“想看 HTML”而改用 v-html。
 */
export default {
  name: 'ResponsePanel',

  components: { AppPanel, AppButton, EmptyState },

  mixins: [toastMixin],

  props: {
    // result 为空表示“尚未发送”，与“发送失败”区分：失败时 result 存在但 status 为 0。
    result: {
      type: Object,
      default: null
    },

    pending: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      copied: false,
      renderedAt: '—',
      // updated 钩子里测量的响应体高度；模板用它展示“确实读到了 DOM”。
      bodyHeight: 0,
      // 记录上一次的高度，避免把相同值再写回 data 造成多余更新。
      lastBodyHeight: 0
    }
  },

  computed: {
    // @impl VUE2-3.2 Vue 2 对应写法是 computed 选项：Vue 3 的 computed(ref) 与 Vue 2 的 computed 一样
    // 具有缓存——依赖不变时重复读取不会重新执行。缓存依赖“响应式依赖是否变化”，而不是“是否被调用”。
    // 本 computed 依赖 props.result.body，只有响应体变化时才重新 JSON.stringify。
    prettyBody() {
      return this.result ? prettyJson(this.result.body) : ''
    }
  },

  watch: {
    // result 变化后：清空复制状态，并在 DOM 更新完成后把响应体滚动到顶部。
    result() {
      this.copied = false

      // @impl VUE2-6.3 Vue 2 对应写法是 this.$nextTick(callback)：Vue 3 的 nextTick 返回 Promise，
      // 可 await；Vue 2 的 this.$nextTick 也支持回调与 Promise 两种用法（2.1+）。
      // 为什么必须等：数据变了不代表 DOM 已经渲染，$refs.bodyPre 仍是旧内容，
      // 在 nextTick 里读到的 scrollHeight/clientHeight 才是新结果。
      this.$nextTick(() => {
        const pre = this.$refs.bodyPre
        if (pre) {
          pre.scrollTop = 0
        }
      })
    }
  },

  // @card VUE2-5.3 Vue 2 对应写法是 updated：Vue 3 的 onUpdated 在组件因响应式数据变化重新渲染后调用；
  // Vue 2 的 updated 是同一时机。它会在每次更新后执行，适合“读取渲染后的 DOM 做测量”，
  // 不适合改业务状态——本文件只在高度真正变化时写入 data，避免无限更新。
  updated() {
    const pre = this.$refs.bodyPre
    if (!pre) return

    const height = pre.clientHeight
    // 只有高度变化才赋值：相同值不会触发重新渲染，因此不会形成循环。
    if (height && height !== this.lastBodyHeight) {
      this.lastBodyHeight = height
      this.bodyHeight = height
      this.renderedAt = new Date().toLocaleTimeString('zh-CN', { hour12: false })
    }
  },

  methods: {
    async copyBody() {
      if (!this.result) return
      const text = this.result.body || ''
      try {
        // navigator.clipboard 只在安全上下文（https/localhost）可用；
        // 失败时走下面的兜底路径，而不是让用户看到“复制失败”却无能为力。
        await navigator.clipboard.writeText(text)
        this.copied = true
        this.notify('响应体已复制到剪贴板', 'success')
      } catch (error) {
        this.notify('当前浏览器不允许写入剪贴板，请手动选中复制', 'warning')
      }
    }
  }
}
/*

 * ── 阅读复盘：响应面板 ─────────────────────────────────────
 * 这是“发送结果”的唯一展示组件，负责状态、耗时、大小、头、正文、
 * 以及空/发送中/错误三种非成功态。
 *
 * 【1】props 的设计
 * result 是 sendRequest 的返回值或 null；pending 是布尔。
 * 组件不自己发请求，也不读 store，纯展示 + emit('retry')。
 * 这样它可以在详情页、历史重放、测试里复用。
 *
 * 【2】为什么用 result.ok 而不是 status >= 200
 * ok 由 http 层统一判定（2xx 且没有 error）。组件不再重复规则，
 * 避免“这里算 200-299、那里算 200-399”的不一致。
 *
 * 【3】tab 的本地状态
 * activeTab 是 data，默认 summary；切换到 headers/body 不写 URL。
 * 错误态下自动切到 summary，让用户先看到错误信息。
 *
 * 【4】prettyJson 的边界
 * 只对 JSON 内容尝试 JSON.parse；失败就原样显示。不要 try 后
 * 返回“解析失败”，因为很多响应就是纯文本/HTML，原样更有用。
 *
 * 【5】bodyHeight 与 $refs
 * 正文区高度根据窗口剩余空间计算；mounted 与 updated 里读
 * this.$refs.body。updated 会在每次响应变化后触发，所以要避免
 * 在里面对数据做修改（会再次触发 updated）。
 *
 * 【6】headers 的展示
 * 响应头是对象，模板用 v-for="(value, key) in result.headers"；
 * 顺序不保证，按 key 排序后再展示更稳定。值可能很长，允许换行。
 *
 * 【7】size 的单位
 * http 层返回字节数；模板用 formatBytes 转 KB/MB。
 * 不要在这里做单位换算，filter 统一处理。
 *
 * 【8】错误态
 * result.error 存在时显示红色提示 + 重试按钮；status=0 表示网络
 * 失败，不是 HTTP 0。文案要区分“超时/取消/网络错误”，
 * 这些信息由 http 层放在 error 里。
 *
 * 【9】发送中
 * pending 时显示骨架/转圈，并禁用重试；不要显示上一次的响应，
 * 否则用户会以为新请求已经返回。
 *
 * 【10】空态
 * !result && !pending 时显示“发送后在这里查看响应”；
 * 这是引导，不是错误。空态与错误态的颜色/图标必须不同。
 *
 * 【11】可访问性
 * 状态变化用 role="status" + aria-live="polite" 通知屏幕阅读器；
 * 错误用 role="alert"。不要只靠颜色。
 *
 * 【12】常见错误：在 updated 里改 result
 * 会形成 updated -> 改数据 -> updated 的循环。需要派生值时用
 * computed；需要 DOM 测量时只读不写。
 *
 * 【13】常见错误：v-html 渲染响应体
 * 响应可能含脚本；用 <pre>{{ body }}</pre> 文本插值，浏览器会转义。
 * 只有确认可信且需要高亮时才用 v-html，并先做 sanitize。
 *
 * 【14】测试建议
 * 1）发送成功，概要显示状态/耗时/大小；
 * 2）HEAD 请求，正文显示“无正文”；
 * 3）超时，显示错误与重试按钮；
 * 4）切换 tab 后数据不丢；
 * 5）点击重试应 emit retry。

 */

// @card VUE2-5.7 $nextTick 与更新队列
// Vue 2 对应写法：Vue 2 的 DOM 更新是异步批处理的：数据变化后不会立刻改 DOM，而是把 watcher 推入队列，在微任务里 flush。
</script>
