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
    // TODO [阶段 2 · 状态与持久化] @todo VUE3-3.1.2
    // 目标：把响应体格式化成带缩进的 JSON，并用 computed 的缓存避免重复格式化
    // 输入：props.result（可能是 null，或 { body, ... }）
    // 输出：字符串；result 为 null 时返回空串，body 不是 JSON 时原样返回
    // 验收：响应面板展开 body 后显示两空格缩进；连续读取 this.prettyBody 两次只执行一次 prettyJson（可在方法里打计数验证）；result.body 变化后结果更新
    // 提示：computed 的缓存依赖“响应式依赖是否变化”；不要在 computed 里改 this.expanded，纯计算才安全
    // 占位：不做格式化，直接返回原始 body（面板能显示，但没有缩进）。
    prettyBody() {
      return this.result ? String(this.result.body == null ? '' : this.result.body) : ''
    }
  },

  watch: {
    // result 变化后：清空复制状态，并在 DOM 更新完成后把响应体滚动到顶部。
    result() {
      this.copied = false

      // TODO [阶段 6 · 历史与重放] @todo VUE3-6.1.5
      // 目标：结果更新后用 this.$nextTick 等 DOM 渲染完成，再把响应体滚动到顶部
      // 输入：props.result 变化；模板里 <pre ref="bodyPre">
      // 输出：bodyPre.scrollTop === 0；不报 $refs.bodyPre 为 undefined
      // 验收：切换两条不同的历史响应，body 滚动条都回到顶部；不加 $nextTick 直接读 scrollHeight 会拿到旧值（可临时对比）
      // 提示：$nextTick 支持回调与 Promise 两种写法；$refs 不是响应式的，依赖它要等渲染完成
      // 占位：只清 copied，不滚动；新结果可能停在旧的滚动位置。
    }
  },

  // TODO [阶段 5 · 发送与响应] @todo VUE3-5.1.3
  // 目标：在 updated 里测量渲染后的响应体高度并记录时间，理解“更新后读 DOM”的时机
  // 输入：this.$refs.bodyPre（渲染完成的 <pre>）、上一次高度 this.lastBodyHeight
  // 输出：高度变化时写 this.bodyHeight / this.renderedAt；高度相同不赋值，避免更新循环
  // 验收：发送不同长度的响应后，面板底部显示的高度随之变化、渲染时间更新；控制台无 “You may have an infinite update loop”
  // 提示：updated 每次重渲染都会跑，只读 DOM、条件写 data；读取前判空 $refs.bodyPre
  // 占位：updated 为空，高度与渲染时间停留在初始值。
  updated() {},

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
</script>
