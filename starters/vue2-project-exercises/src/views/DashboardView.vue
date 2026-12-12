<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">仪表盘</h2>
        <p class="page-subtitle">
          集合 {{ collectionCount }} 个 · 请求 {{ totalRequests }} 条 · 历史 {{ historyCount }} 条
        </p>
      </div>
      <div class="toolbar">
        <AppButton size="sm" @pressed="goCollections">管理集合</AppButton>
        <AppButton size="sm" variant="primary" @pressed="goHistory">查看历史</AppButton>
      </div>
    </div>

    <!-- 统计卡：数据全部来自 computed，模板只负责摆放。
         补充 VUE3-10.1.1 模板插值：{{ stat.value }} 由渲染函数在每次依赖变化时重新求值；
         Vue 2 与 Vue 3 的 mustache 语法一致，区别只在 Vue 3 的 ref 会自动解包。 -->

    <!-- 例外提示：本页用了 `{{ entry.at | formatTime }}` 这类过滤器，属于 Vue 2 独有语法；
         Vue 3 已移除过滤器，需改成方法调用 `{{ formatTime(entry.at) }}`。 -->
    <div class="stat-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card">
        <span class="stat-label">{{ stat.label }}</span>
        <strong class="stat-value">{{ stat.value }}</strong>
        <span class="stat-hint">{{ stat.hint }}</span>
      </div>
    </div>

    <div class="grid grid-2">
      <AppPanel ref="recentPanel" title="最近请求" desc="按发送时间倒序，最多显示 5 条">
        <template #actions>
          <AppButton size="sm" variant="ghost" @pressed="inspectPanelRef">检查组件引用</AppButton>
        </template>

        <EmptyState
          v-if="recentEntries.length === 0"
          title="还没有历史记录"
          hint="到集合里打开一个请求并点击“发送请求”，这里就会出现记录。"
        >
          <AppButton size="sm" variant="primary" @pressed="goCollections">去发第一个请求</AppButton>
        </EmptyState>

        <div v-else class="list">
          <router-link
            v-for="entry in recentEntries"
            :key="entry.id"
            class="list-item"
            :to="{ name: 'history' }"
          >
            <RequestMethodBadge :method="entry.method" />
            <span class="list-item-main">
              <span class="list-title">{{ entry.requestName }}</span>
              <span class="list-meta mono">{{ entry.url | truncate(64) }}</span>
            </span>
            <span class="list-aside">
              <span :class="entry.ok ? 'status-ok' : 'status-error'">{{ entry.status | formatStatus }}</span>
              <span>{{ entry.durationMs | formatDuration }}</span>
              <span class="faint">{{ entry.at | formatTime }}</span>
            </span>
          </router-link>
        </div>
      </AppPanel>

      <AppPanel title="集合概览" desc="点一行进入集合详情">
        <div v-if="collections.length" class="list">
          <router-link
            v-for="collection in collections.slice(0, 3)"
            :key="collection.id"
            class="list-item"
            :to="{ name: 'collection-detail', params: { collectionId: collection.id } }"
          >
            <span
              class="brand-mark"
              :style="{ background: collection.color, width: '30px', height: '30px' }"
              aria-hidden="true"
            >
              {{ collection.name.slice(0, 1) }}
            </span>
            <span class="list-item-main">
              <span class="list-title">{{ collection.name }}</span>
              <span class="list-meta">
                {{ collection.requests.length }} 个请求 · {{ collection.baseUrl || '未设置 baseUrl' }}
              </span>
            </span>
            <span class="list-aside">→</span>
          </router-link>
        </div>
        <EmptyState v-else title="还没有集合" hint="集合是请求分组，先创建一个集合。" />

        <template #footer>
          <span class="faint tiny">共 {{ collections.length }} 个集合</span>
          <AppButton size="sm" variant="ghost" @pressed="goCollections">全部集合</AppButton>
        </template>
      </AppPanel>
    </div>

    <AppPanel title="运行时配置" desc="部分来自 Vuex，部分来自根组件的 provide/inject">
      <div class="detail-grid">
        <span class="detail-key">注入的主题</span>
        <span class="detail-value">
          {{ injectedTheme }}
          <span class="faint">（provide 的是 store 里的同一个对象，切换主题会同步变化）</span>
        </span>

        <span class="detail-key">激活环境</span>
        <span class="detail-value">{{ activeEnvironmentName || '未选择' }}</span>

        <span class="detail-key">请求超时</span>
        <span class="detail-value">{{ timeoutMs }} ms</span>

        <span class="detail-key">历史上限</span>
        <span class="detail-value">{{ historyLimit }} 条</span>

        <span class="detail-key">组件引用</span>
        <span class="detail-value">{{ panelRefInfo }}</span>

        <span class="detail-key">成功率</span>
        <span class="detail-value">{{ successRate }}%</span>
      </div>
    </AppPanel>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   Vuex mapState/mapGetters 在页面里的用法、computed 派生统计、模板引用组件实例、inject 读取主题。
 * API / 语法最小用法：
 *   computed: { ...mapGetters(['collectionCount']), ...mapState('collections', ['collections']) }
 *   this.$refs.recentPanel
 * 在数据流里起什么作用：
 *   store 的各模块 → mapState/mapGetters → computed → 模板；
 *   “检查组件引用”按钮读取 AppPanel 实例，演示 $refs 能拿到子组件（而不只是 DOM）。
 * 常见错误：
 *   1. 在 data 里 `collections: this.$store.state.collections`：初始化时拷贝了引用，
 *      之后 store 整体替换数组，页面仍指向旧数组（解构/缓存丢失响应式）；
 *   2. 在模板里写 method 调用做统计：每次渲染都重新计算，且不会缓存；
 *   3. 在 created 里读 $refs：DOM/子组件还没挂载，拿到 undefined。
 * 相关文件：
 *   src/store/index.js、src/components/AppPanel.vue、src/components/EmptyState.vue、src/views/HistoryView.vue。
 * 阅读顺序：
 *   src/store/index.js → 本文件 → src/views/CollectionsView.vue。
 */

import { mapGetters, mapState } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import EmptyState from '@/components/EmptyState.vue'
import RequestMethodBadge from '@/components/RequestMethodBadge.vue'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：首页是“导航 + 统计 + 最近记录” ───────────────────
 *
 * 【1】统计数字全部来自 getters，不在首页重新 reduce。
 *   collectionCount/totalRequests/historyCount 与顶栏、集合页共用同一口径；
 *   如果首页自己 state.collections.reduce(...)，新增集合后可能因为漏算 requests 而不一致。
 *
 * 【2】最近记录只取 5 条，且用 computed 切片。
 *   history/newestFirst 已经按时间倒序；slice(0,5) 不改变原数组。
 *   模板里直接遍历 50 条也能用，但首页重点是“导流”，不是完整历史；
 *   完整列表交给 /history。
 *
 * 【3】快捷入口用命名路由。
 *   /collections 与 /history 是用户最常去的两个页面；用 router-link 保留中键/新标签能力。
 *
 * 【4】失败记录用 statusText 区分。
 *   历史条目的 ok 布尔值决定颜色；不要用 status === 200 判断成功——
 *   201/204 也是成功，3xx 在 fetch 里通常已经跟随，最终 status 可能是 200。
 *
 * 【5】为什么首页也注入 themeState。
 *   演示 provide/inject 的“跨层级”能力：App 提供，首页消费；中间没有 prop 传递。
 *   如果只在外壳用，provide/inject 与直接 import 区别不明显；首页多一个消费方，
 *   读者能看到“祖先提供、后代任意层级读取”的效果。
 *
 * 【6】$refs 只用于滚动/聚焦这类 DOM 操作。
 *   首页的“查看全部”按钮不通过 $refs 调子组件方法，而是直接 router.push；
 *   $refs 指向组件时能调方法，但会让父子耦合；能用路由/事件解决就不用 ref。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 在 computed 里调用 this.$router.push：computed 应纯计算，导航是副作用；
 *    放到 method 或模板事件里。
 * 2. 用 v-if 控制统计卡片，导致 mounted 时 $refs 不存在；需要 ref 的元素不要放在 v-if 里。
 * 3. 时间显示直接用 entry.at：ISO 字符串很长，用 formatTime filter 统一成“今天 HH:mm”。
 * 4. 空历史时显示 0% 成功率：没有记录时 successRate 应为 '—'，避免误导。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 用 inject('themeState') 拿 reactive 对象；Vue 2 的 inject 拿到的是普通对象，
 * 但对象内部的 reactive 属性仍能追踪（provide 的是 Vue.observable 包装后的对象）。
 * mapGetters 在 Vue 3 里通常换成 store.getters 或 storeToRefs。
 * 首页没有生命周期副作用，因此 onMounted/mounted 的差异在这里不出现。
 */
export default {
  name: 'DashboardView',

  components: { AppPanel, AppButton, EmptyState, RequestMethodBadge },

  mixins: [toastMixin],

  // TODO [阶段 8 · 组件通信] @todo VUE3-7.4.2
  // 目标：用 inject 接收 App 提供的 **响应式对象本身**（themeState），在仪表盘展示当前主题
  // 输入：祖先组件 App.vue 的 provide() 返回 { themeState: this.$store.state.settings }
  // 输出：this.themeState 指向同一对象；切换主题时“当前主题”文字实时更新
  // 验收：仪表盘显示当前主题名；到设置页切换主题后返回仪表盘，文字已更新；若 provide 写成 { theme: this.theme } 值拷贝则不会更新
  // 提示：inject 选项写 `from` 指定 provide 的 key，默认值用于祖先没提供时；传引用才能保住响应式
  // 占位：未指定 from，注入不到，显示“未注入”。
  inject: {
    themeState: {
      default: null
    }
  },

  data() {
    return {
      // 由 mounted / 点击按钮更新，用来展示 $refs 的实际内容。
      panelRefInfo: '尚未检查'
    }
  },

  computed: {
    // @card VUE3-2.2.4 Vue 2 对应写法是“不要从 this.$store.state 解构后长期持有”：Vue 3 的 reactive 对象解构后，
    // 基本类型字段变成普通值，失去响应式；Vue 2 的对应陷阱是把 this.$store.state.collections 缓存到 data
    // 或局部变量——store 之后整体替换数组时，缓存仍指向旧数组。mapState/mapGetters 每次求值都重新读取，
    // 等价于 Vue 3 里对每个字段分别使用 computed 或 toRefs。
    ...mapState('collections', ['collections']),
    ...mapState('history', ['entries']),
    ...mapState('settings', ['timeoutMs', 'historyLimit']),
    ...mapGetters(['collectionCount', 'totalRequests', 'historyCount', 'activeEnvironmentName']),

    recentEntries() {
      // slice 不修改原数组；history 模块已经按时间倒序存放。
      return this.entries.slice(0, 5)
    },

    successRate() {
      if (this.entries.length === 0) return 0
      const success = this.entries.filter((entry) => entry.ok).length
      return Math.round((success / this.entries.length) * 100)
    },

    // 补充 VUE3-3.1.1 Vue 2 对应写法是 computed 选项：Vue 3 的 computed(() => ...) 是基于依赖的派生状态，
    // Vue 2 的 computed 语义完全相同：只读、缓存、依赖变化才重新求值。本 computed 把四张统计卡
    // 整理成数组，模板用 v-for 渲染，新增指标只改这里。
    stats() {
      return [
        { label: '集合', value: this.collectionCount, hint: 'collections 模块' },
        { label: '请求', value: this.totalRequests, hint: '所有集合内的请求总数' },
        { label: '历史', value: this.historyCount, hint: `最多保留 ${this.historyLimit} 条` },
        { label: '成功率', value: `${this.successRate}%`, hint: '基于当前历史记录' }
      ]
    },

    // @card VUE3-2.1.3 Vue 2 对应写法是“模板里直接写变量名”：Vue 3 的 ref 在模板中会自动解包，
    // 写 {{ theme }} 而不是 {{ theme.value }}；Vue 2 的响应式属性本来就没有 .value 外壳，
    // 模板里同样直接写 {{ injectedTheme }}。本 computed 读取注入对象，模板无需任何解包语法。
    injectedTheme() {
      return this.themeState ? this.themeState.theme : '未注入'
    }
  },

  // TODO [阶段 9 · 生命周期与清理] @todo VUE3-6.1.3
  // 目标：在 mounted 里通过 this.$refs.recentPanel 读取子组件实例，拿到它的 $el 与内部行数
  // 输入：模板 `<AppPanel ref="recentPanel">`；子组件已挂载完成
  // 输出：this.panelRefInfo 写入 “AppPanel 实例可用，内部列表 N 行”；ref 为空时给出提示字符串
  // 验收：仪表盘“最近请求”面板下方的引用信息有行数；在 created 里读 $refs.recentPanel 是 undefined
  // 提示：created 时 DOM/子组件还没挂载，要读引用用 mounted 或 this.$nextTick；Vue 2 的 ref 指向完整组件实例
  // 占位：mounted 为空，引用信息停在“尚未检查”。
  mounted() {},

  methods: {
    goCollections() {
      this.$router.push({ name: 'collections' }).catch(() => {})
    },

    goHistory() {
      this.$router.push({ name: 'history' }).catch(() => {})
    },

    // $refs 指向组件实例，不只是 DOM：这里同时读取了组件选项 name 与根元素内容。
    inspectPanelRef() {
      const panel = this.$refs.recentPanel
      if (!panel) {
        this.panelRefInfo = '组件引用为空'
        this.notifyError('没有拿到组件引用，可能尚未挂载')
        return
      }
      const rowCount = panel.$el.querySelectorAll('.list-item').length
      this.panelRefInfo = `组件名 ${panel.$options.name} · 列表 ${rowCount} 行 · 标题 prop「${panel.title}」`
      this.notify('已通过 $refs 读取到 AppPanel 组件实例', 'info')
    }
  }
}
</script>
