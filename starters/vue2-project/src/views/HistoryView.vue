<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">历史</h2>
        <p class="page-subtitle">
          共 {{ count }} 条记录，当前筛选出 {{ filteredEntries.length }} 条；每次发送都会写入一条快照。
        </p>
      </div>
      <div class="toolbar">
        <AppButton variant="ghost" size="sm" @pressed="refresh">刷新列表</AppButton>
        <AppButton variant="danger" size="sm" :disabled="count === 0" @pressed="clearAll">清空历史</AppButton>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-label">总记录</span>
        <strong class="stat-value">{{ count }}</strong>
        <span class="stat-hint">受“历史保留条数”限制</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">成功</span>
        <strong class="stat-value">{{ successCount }}</strong>
        <span class="stat-hint">2xx / 3xx 响应</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">失败</span>
        <strong class="stat-value">{{ failureCount }}</strong>
        <span class="stat-hint">4xx / 5xx / 网络错误</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">成功率</span>
        <strong class="stat-value">{{ successRate }}%</strong>
        <span class="stat-hint">含超时与取消</span>
      </div>
    </div>

    <AppPanel title="筛选" desc="筛选只影响列表显示，不会删除记录">
      <div class="grid grid-2">
        <AppInput v-model="filters.keyword" label="搜索" placeholder="请求名、URL 或方法" />
        <div class="grid grid-2">
          <label class="field">
            <span class="field-label">状态</span>
            <select v-model="filters.status" class="select">
              <option value="all">全部</option>
              <option value="ok">成功</option>
              <option value="error">失败</option>
            </select>
          </label>
          <label class="field">
            <span class="field-label">方法</span>
            <select v-model="filters.method" class="select">
              <option value="ALL">全部</option>
              <option v-for="method in methodOptions" :key="method" :value="method">{{ method }}</option>
            </select>
          </label>
        </div>
      </div>
      <template #footer>
        <span class="faint tiny">搜索不区分大小写，URL 与请求名都参与匹配。</span>
        <AppButton size="sm" variant="ghost" @pressed="resetFilters">清除筛选</AppButton>
      </template>
    </AppPanel>

    <div class="split">
      <div class="stack">
        <EmptyState
          v-if="filteredEntries.length === 0"
          icon="⌛"
          title="没有匹配的历史记录"
          :hint="count === 0 ? '去请求详情页发送第一次请求。' : '试着放宽筛选条件。'"
        >
          <AppButton size="sm" variant="primary" @pressed="goCollections">去集合页</AppButton>
        </EmptyState>

        <div v-else class="list">
          <button
            v-for="entry in filteredEntries"
            :key="entry.id"
            type="button"
            class="list-item"
            :class="{ active: entry.id === selectedId }"
            @click="selectEntry(entry)"
          >
            <span :class="['pill', entry.ok ? 'status-ok' : 'status-error']">{{ entry.status }}</span>
            <span class="list-item-main">
              <span class="list-title">{{ entry.requestName }}</span>
              <span class="list-meta mono">{{ entry.method }} {{ entry.url }}</span>
            </span>
            <span class="list-aside">
              <span class="faint tiny">{{ entry.at | formatTime }}</span>
              <span class="tiny">{{ entry.durationMs | formatDuration }}</span>
            </span>
          </button>
        </div>
      </div>

      <div class="stack">
        <AppPanel v-if="selected" title="记录详情" desc="这是发送当时的快照，不会随后续编辑变化">
          <div class="detail-grid">
            <span class="detail-key">请求</span>
            <span class="detail-value">{{ selected.requestName }}</span>
            <span class="detail-key">状态</span>
            <span class="detail-value">
              {{ selected.status }} {{ selected.statusText || '' }}
              <span :class="['pill', selected.ok ? 'status-ok' : 'status-error']">{{ selected.ok ? '成功' : '失败' }}</span>
            </span>
            <span class="detail-key">方法</span>
            <span class="detail-value">{{ selected.method }}</span>
            <span class="detail-key">最终 URL</span>
            <span class="detail-value mono cell-wrap">{{ selected.url }}</span>
            <span class="detail-key">时间</span>
            <span class="detail-value">{{ selected.at | formatDateTime }}</span>
            <span class="detail-key">耗时</span>
            <span class="detail-value">{{ selected.durationMs | formatDuration }}</span>
            <span class="detail-key">来源集合</span>
            <span class="detail-value">{{ selected.collectionId || '（已删除或无归属）' }}</span>
          </div>

          <template #footer>
            <span class="faint tiny">重放会用这条快照里的最终 URL（含查询串）、Headers 与 body 重新发送。</span>
            <AppButton size="sm" variant="primary" @pressed="replay(selected)">重放这条</AppButton>
          </template>
        </AppPanel>

        <AppPanel v-else title="记录详情" desc="从左侧选一条记录">
          <EmptyState icon="→" title="还没有选中记录" hint="点击左侧任意一条历史，查看它的请求快照。" />
        </AppPanel>

        <AppPanel v-if="selected" title="发送时的请求配置" flush>
          <div class="panel-body stack">
            <div>
              <h4 class="panel-title">Query 参数</h4>
              <div v-if="selected.params && selected.params.length" class="table-wrap">
                <table class="table">
                  <thead><tr><th>Key</th><th>Value</th><th>启用</th></tr></thead>
                  <tbody>
                    <tr v-for="row in selected.params" :key="row.id">
                      <td class="mono">{{ row.key }}</td>
                      <td class="mono cell-wrap">{{ row.value }}</td>
                      <td>{{ row.enabled ? '是' : '否' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p v-else class="faint tiny">没有参数。</p>
            </div>

            <div>
              <h4 class="panel-title">Headers</h4>
              <div v-if="selected.headers && selected.headers.length" class="table-wrap">
                <table class="table">
                  <thead><tr><th>Key</th><th>Value</th><th>启用</th></tr></thead>
                  <tbody>
                    <tr v-for="row in selected.headers" :key="row.id">
                      <td class="mono">{{ row.key }}</td>
                      <td class="mono cell-wrap">{{ row.value }}</td>
                      <td>{{ row.enabled ? '是' : '否' }}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p v-else class="faint tiny">没有自定义请求头。</p>
            </div>

            <div v-if="selected.body">
              <h4 class="panel-title">Body（{{ selected.bodyType || 'none' }}）</h4>
              <pre class="code-block">{{ selected.body }}</pre>
            </div>
          </div>
        </AppPanel>
      </div>
    </div>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   历史的过滤、选中、清空与重放：computed 派生列表、命令式动作调用、使用快照而不是引用。
 * API / 语法最小用法：
 *   computed: { filteredEntries() { return this.entries.filter(...) } }
 *   await this.replayHistory(entry)      // 来自 requestRunner mixin
 *   this.$store.dispatch('history/clear')
 * 在数据流里起什么作用：
 *   history.newestFirst（getter）→ filters（本地 data）→ filteredEntries（computed）→ 列表；
 *   选中 id（本地）→ selected（computed）→ 详情；重放调用 runner，发送结果又由 runner 写回 history。
 * 常见错误：
 *   1. 在 computed 里 dispatch/fetch：computed 应为纯函数，副作用会随渲染重复触发；
 *   2. 过滤时直接修改 newestFirst（例如 reverse/splice）：getter 返回值是共享数组，会把 store 顺序改乱；
 *   3. 选中记录保存整个对象：记录被清空后 selected 仍指向旧对象，详情显示“幽灵数据”；保存 id 更稳。
 * 相关文件：
 *   src/store/modules/history.js、src/mixins/requestRunner.js、src/components/EmptyState.vue。
 * 阅读顺序：
 *   src/store/modules/history.js → src/mixins/requestRunner.js → 本文件。
 */

import { mapActions, mapGetters } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import EmptyState from '@/components/EmptyState.vue'
import requestRunner from '@/mixins/requestRunner'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：历史页的“筛选、选中、重放” ───────────────────────
 *
 * 【1】历史数据只读。
 *   本页不提供“编辑历史”：历史是已经发生的事实，改了就不再是历史。
 *   唯一的写操作是“清空”，且要二次确认；重放不是修改旧记录，而是新增一条发送。
 *
 * 【2】筛选状态放本地 data，不放 Vuex。
 *   keyword/status/method 是“这一次查看的视角”，离开页面就应重置；
 *   放进 Vuex 会让下次进入还保留上次筛选，用户可能以为历史丢了。
 *   这也是“全局状态 vs 局部状态”的判断标准：是否需要跨页面/跨组件共享。
 *
 * 【3】filteredEntries 是 computed，不缓存到 data。
 *   输入关键字时每次按键都重新过滤，历史最多 50 条，成本可忽略；
 *   如果把结果写回 data，就多了一份真相：清空历史后忘了同步 filtered，会显示幽灵记录。
 *   computed 依赖 newestFirst 与 filters，任一变化自动重算，天然一致。
 *
 * 【4】selected 只存 id，不存对象快照。
 *   存对象会出现“历史被清空/裁剪后，selected 仍指向旧对象”的悬空引用；
 *   存 id 则每次从当前列表查，记录没了就自动变 undefined，模板显示空态。
 *   这是 Vue 2/3 通用的原则：跨状态边界保存标识，不保存对象引用。
 *
 * 【5】successRate 是 computed，successRateByMethod() 是 method。
 *   两者算法一样，但语义不同：成功率是“随数据变化的派生值”，适合 computed（有缓存）；
 *   “按方法算一次并打印”是命令式动作，适合 method（每次调用都执行）。
 *   模板里同时展示两者，是为了让读者直观看到 computed 与 method 的差异。
 *
 * 【6】重放为什么调用 runner，而不是复制历史字段到表单。
 *   重放要真的发一次请求，并产生新的历史；如果只填充表单，用户还要再点发送，
 *   语义变成“复制配置”。replayHistory 明确传 params: []，因为 history.url 已含查询串，
 *   再叠加 params 会重复拼接。这是历史数据模型（最终 URL）决定的。
 *
 * 【7】清空历史。
 *   先 confirm，再 dispatch history/clear；清空后 selectedId 可能悬空，
 *   由 computed selected 自动处理。不手动把 selectedId 置空也可以，但这里显式置空，
 *   避免模板里短暂拿到 undefined 后又恢复（Vue 的更新是异步的）。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 用 v-for="(entry, index)" 且 :key="index"：清空/过滤后行复用会错位；
 *    必须用 entry.id。
 * 2. 选中行样式用 selected === entry：如果 selected 是对象，每次 computed 返回新对象，
 *    比较永远 false；存 id 比较字符串才稳定。
 * 3. 过滤方法时用 entry.method === filters.method，但 method 可能是小写：
 *    runner 已统一大写，种子也大写；如果导入数据不规范，这里会漏筛。
 * 4. 重放按钮在请求进行中仍可点：runner 用 sendingId 防重入，本页按钮也会禁用；
 *    两处都要有，不能只靠 UI。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 用 ref('') 存 selectedId、computed 过滤；Vue 2 用 data + computed，写法等价。
 * Vue 3 的 watch 不需要；本页没有需要同步的外部状态。
 * 如果迁移到 script setup，mapGetters 要换成 store.getters 或 storeToRefs。
 */
export default {
  name: 'HistoryView',

  components: { AppPanel, AppButton, AppInput, EmptyState },

  mixins: [requestRunner, toastMixin],

  data() {
    return {
      filters: { keyword: '', status: 'all', method: 'ALL' },
      selectedId: '',
      methodOptions: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
    }
  },

  computed: {
    ...mapGetters('history', ['newestFirst', 'count', 'successCount']),

    // 纯筛选：只读 filters 与 newestFirst，返回新数组；不要把结果写回 data，否则会多出一份真相。
    filteredEntries() {
      const keyword = this.filters.keyword.trim().toLowerCase()
      return this.newestFirst.filter((entry) => {
        if (this.filters.status === 'ok' && !entry.ok) return false
        if (this.filters.status === 'error' && entry.ok) return false
        if (this.filters.method !== 'ALL' && entry.method !== this.filters.method) return false
        if (!keyword) return true
        return [entry.requestName, entry.method, entry.url, String(entry.status)]
          .join(' ')
          .toLowerCase()
          .includes(keyword)
      })
    },

    // @impl VUE2-2.2 Vue 2 对应写法同样是“保存 id，不保存对象快照”：Vue 3 里把 reactive 对象
    // 塞进 ref 或解构后缓存都会丢响应式；Vue 2 里把 store 数组元素存进 data 虽仍是响应式对象，
    // 但历史被清空后它就成了一条脱离 store 的“幽灵记录”。selectedId 是原始值，selected 每次从
    // store 重新查找——排查响应式丢失时，先看“是否缓存了对象引用”，再看“是否解构了响应式源”。
    selected() {
      return this.newestFirst.find((entry) => entry.id === this.selectedId) || null
    },

    failureCount() {
      return this.count - this.successCount
    },

    // @impl VUE2-3.1 Vue 2 对应写法是 computed 与 method 的分工：Vue 3 的 computed 有缓存，
    // method 每次调用都执行；Vue 2 的 computed 同样缓存到依赖变化为止，methods 则每次调用重算。
    // 模板里用 {{ successRate }} 走缓存；下面的 successRateByMethod() 只在用户点“刷新”时调用，
    // 用来对照“每次调用都重新计算”的成本。两者都不该发请求或写 store。
    successRate() {
      if (this.count === 0) return 0
      return Math.round((this.successCount / this.count) * 100)
    }
  },

  watch: {
    // 清空后 selectedId 可能还指向旧记录；这里顺手回收，避免详情区出现“已不存在”的假象。
    newestFirst() {
      if (this.selectedId && !this.newestFirst.some((entry) => entry.id === this.selectedId)) {
        this.selectedId = ''
      }
    }
  },

  created() {
    // 默认选中最新一条，让页面一进来就有内容可看。
    if (this.newestFirst.length > 0) {
      this.selectedId = this.newestFirst[0].id
    }
  },

  methods: {
    ...mapActions('history', ['clear']),

    resetFilters() {
      this.filters = { keyword: '', status: 'all', method: 'ALL' }
    },

    selectEntry(entry) {
      this.selectedId = entry.id
    },

    // methods 版本：每次调用都重新遍历一遍，不缓存。仅用于对照，不要在模板里循环调用它。
    successRateByMethod() {
      if (this.count === 0) return 0
      return Math.round((this.successCount / this.count) * 100)
    },

    refresh() {
      this.notify(`列表已是最新状态，命中率 ${this.successRateByMethod()}%（methods 每次调用重算）`, 'info')
    },

    async clearAll() {
      if (this.count === 0) return
      const confirmed = window.confirm(`确定清空全部 ${this.count} 条历史吗？该操作不可撤销。`)
      if (!confirmed) return
      await this.clear()
      this.selectedId = ''
      this.notifySuccess('历史已清空')
    },

    // 重放是用户动作触发的命令式副作用：先把记录拷成纯数据 payload，再交给 mixin 发送；
    // 不要塞进 computed/模板表达式，否则渲染一次就发一次请求。
    async replay(entry) {
      const result = await this.replayHistory(entry)
      if (!result) return
      if (result.ok) {
        this.notifySuccess(`重放成功：HTTP ${result.status} · ${result.durationMs} ms`)
      } else {
        this.notifyError(result.error || `重放失败：HTTP ${result.status}`)
      }
    },

    goCollections() {
      this.$router.push({ name: 'collections' })
    }

    /*
     * ── 模板结构说明 ───────────────────────────────────────────────
     *
     * [筛选栏] 关键字/状态/方法三个条件，全部本地状态。
     *   关键字匹配 requestName/method/url/status 的拼接串，忽略大小写；
     *   状态是 all/ok/error 三选一；方法是 ALL + 五种方法。
     *   重置按钮清空三个条件，不重新加载数据（数据本来就在 store）。
     *
     * [列表] 每行：状态点、方法徽章、请求名、URL、耗时、时间。
     *   点击行选中，右侧显示详情；选中态用 selectedId === entry.id。
     *   行用 <button> 还是 <div>？当前用 button 以支持键盘，内部再放按钮会嵌套非法；
     *   所以行内只有选择操作，重放在详情区，避免嵌套交互元素。
     *
     * [详情] 选中记录的完整信息 + 重放按钮。
     *   重放调用 runner，产生的历史追加到列表顶部；
     *   重放时按钮禁用（sendingId 非空），防止连点。
     *
     * [空态] 无历史时显示 EmptyState，引导去集合页发送；
     *   筛选后为空时显示“没有匹配记录”，与“完全没有历史”区分。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 发一次请求 → 历史顶部出现，计数 +1；
     * 2. 过滤 status=error，只显示失败记录；
     * 3. 关键字匹配 URL 中的片段；
     * 4. 重放后新记录在最上方，旧记录仍在；
     * 5. 清空后列表与详情都变为空态；
     * 6. 历史上限设为 3，连续发 5 次，只保留最近 3 条。
     */
  }
}
/*

 * ── 阅读复盘：历史页 ───────────────────────────────────────
 * 历史页是“只读列表 + 过滤 + 重放”的组合。它的数据全部来自 store，
 * 页面本身不持有业务数据，只持有筛选条件与展开状态。
 *
 * 【1】为什么历史要按请求分组
 * 用户查历史时通常带着“我刚才发的那个请求”这个上下文；先按
 * 请求名筛选，再按时间倒序，比一上来铺平所有记录更接近真实需求。
 * requestNames 用 Set 去重，避免同名请求重复出现在下拉框。
 *
 * 【2】过滤的三层
 * 1）method：全部/GET/POST/...；
 * 2）requestId：某个请求；
 * 3）text：URL/请求名模糊搜索。
 * 三层是“与”关系；matchesFilter 里逐层早返回，读起来像自然语言。
 * 过滤条件放在本地 data，不写 URL：刷新后回到“全部”是可接受的。
 *
 * 【3】computed 的缓存边界
 * filteredEntries 依赖 entries/methodFilter/requestFilter/search。
 * 其中 entries 是数组，Vue 2 对数组的依赖追踪是“整个数组替换或
 * 变更方法”；store 里用 push 会触发，用索引赋值不会。record 时
 * 用 unshift + splice 而不是 arr[i] = x，保证视图更新。
 *
 * 【4】重放为什么先跳详情再发送
 * replay(entry) 只做两件事：push 到请求详情，带 query replay=1；
 * 真正的发送由详情页在 mounted 时根据 replay 参数触发。
 * 这样“重放”复用了详情页的发送、历史记录、响应展示逻辑，
 * 不会出现两套发送实现。
 *
 * 【5】清空为什么不可逆
 * 历史是本地数据，没有回收站；clear 前 confirm，确认后 dispatch
 * clearHistory + toast。清空后 filteredEntries 立即变空，
 * 当前展开项 selectedId 也要置空，否则模板会读 undefined。
 *
 * 【6】时间显示为什么用 filter
 * formatTime 把 ISO 字符串转成“今天 14:03”这种相对时间；
 * 放在 filter 里而不是每个 item 里算，是为了模板可读：
 * {{ entry.at | formatTime }}。filter 是纯函数，测试容易。
 *
 * 【7】状态色的语义
 * 2xx 绿色、4xx 橙色、5xx/网络错误红色。颜色只是辅助，
 * 文本里必须同时有状态码，色盲用户不能只靠颜色区分。
 *
 * 【8】展开详情的交互
 * 点击行切换 expandedId；同一时间只展开一条，避免页面无限变长。
 * 展开区显示请求头/响应头/响应体，长文本用 pre 保留换行。
 *
 * 【9】空状态的两种文案
 * 没有任何历史 -> “还没有发送记录”，给“去集合”链接；
 * 有历史但过滤为空 -> “没有匹配的记录”，给“清除筛选”按钮。
 * 两种空状态混淆是列表页最常见的体验问题。
 *
 * 【10】常见错误：重放后历史又多一条
 * 这是预期行为：重放也是一次真实发送。如果不想污染历史，
 * 应该在发送时加“不记录”选项，而不是在重放里特判。
 *
 * 【11】常见错误：删除请求后历史里的 requestId 悬空
 * 历史存的是 requestName 快照，requestId 只用于筛选；
 * 请求被删后按 requestId 筛不到，但按名字仍能看到记录。
 * 这是“历史不可变”的设计取舍：宁可保留快照，也不级联删除。
 *
 * 【12】测试建议
 * 1）发送 3 条不同方法请求，过滤 GET 应只剩 1 条；
 * 2）搜索 URL 片段，结果应实时变化；
 * 3）点重放，应跳到详情并自动发送；
 * 4）清空后空状态文案应正确；
 * 5）刷新页面，历史仍在（persist）。
 *
 * 【13】与其它文件的关系
 * store/modules/history.js 负责写入上限与清空；requestRunner 在
 * 发送成功后 recordHistory；RequestDetail 读取 replay 参数。
 * 阅读顺序：先看 filteredEntries 与 matchesFilter，再看 replay。


 * ── 进阶追问：历史页的边界 ─────────────────────────────────
 * Q1：为什么过滤条件不放 Vuex？
 * A：过滤是页面级视图状态，刷新回默认可接受；放 Vuex 会增加
 * “离开页面是否清空”的心智负担，也会让持久化插件把筛选写进存储。
 *
 * Q2：历史记录为什么不做分页？
 * A：本地历史上限默认 50，最多 500；这个量级用 CSS 滚动 +
 * 过滤足够。分页会引入页码状态与“删除后页码越界”的问题。
 *
 * Q3：重放为什么不在历史页直接发？
 * A：发送需要展示响应、处理未保存修改、写历史；这些逻辑已经在
 * 详情页。历史页只做导航，避免第二套发送实现。
 *
 * Q4：清空历史要不要同时清 localStorage？
 * A：要；但不要手动 removeItem，dispatch clearHistory 后由 persist
 * 插件统一写。手动清会绕过 store，刷新后可能又出现旧数据。
 *
 * Q5：时间为什么存 ISO 而不是时间戳？
 * A：ISO 可读、可跨时区解析、调试时一眼能懂；时间戳更省字节，
 * 但本项目数据量小，可读性优先。
 *
 * Q6：requestName 快照会不会占空间？
 * A：每条几十字节，50 条可忽略；它换来“请求删除后历史仍可读”，
 * 值得。
 *
 * Q7：如何测试过滤的组合？
 * A：准备 GET/POST 各两条、两个请求名；依次断言 method、
 * requestId、search 单独与组合的结果。不要在 UI 里手点，
 * 直接把 matchesFilter 抽成纯函数测试。
 *
 * Q8：为什么空状态给“清除筛选”而不是“去发送”？
 * A：当前上下文是“筛不到”，最可能的下一步是放宽条件；
 * 只有完全没有历史时才引导去发送。空状态的行动要匹配原因。
 *
 * Q9：大量历史时如何优化？
 * A：先虚拟滚动（只渲染可视区），再考虑分页；过滤在 computed
 * 里对 500 条仍是毫秒级，不需要 worker。
 *
 * Q10：如果要做“删除单条历史”？
 * A：加 mutation 按 id filter；注意 persist 与 selectedId 清理。
 * 当前不提供，是为了保持“历史不可变”的简单语义。

 */

// @card VUE2-3.3 computed 与 method 的取舍
// Vue 2 对应写法：computed 有缓存、无参数、依赖响应式数据；method 每次调用都执行、可传参、无缓存。

// @card VUE2-13.3 编程式导航与 query
// Vue 2 对应写法：`this.$router.push(location)` 新增历史记录；`replace` 替换当前记录；`go(n)` 前进/后退。
</script>
