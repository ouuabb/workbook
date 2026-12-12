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

    // 补充 VUE3-2.3.4 Vue 2 对应写法同样是“保存 id，不保存对象快照”：Vue 3 里把 reactive 对象
    // 塞进 ref 或解构后缓存都会丢响应式；Vue 2 里把 store 数组元素存进 data 虽仍是响应式对象，
    // 但历史被清空后它就成了一条脱离 store 的“幽灵记录”。selectedId 是原始值，selected 每次从
    // store 重新查找——排查响应式丢失时，先看“是否缓存了对象引用”，再看“是否解构了响应式源”。
    selected() {
      return this.newestFirst.find((entry) => entry.id === this.selectedId) || null
    },

    failureCount() {
      return this.count - this.successCount
    },

    // 成功率的“缓存版”：模板里用 {{ successRate }}，依赖不变时不会重算。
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

    // TODO [阶段 6 · 历史与重放] @todo VUE3-3.1.3
    // 目标：实现与 successRate computed 算法相同的 method，亲自对比“缓存”与“每次重算”
    // 输入：this.count、this.successCount（来自 mapGetters）
    // 输出：0–100 的整数百分比；count 为 0 时返回 0
    // 验收：点“刷新”弹出的提示里百分比与页面 computed 一致；在方法里打日志可看到每次点击都执行，而 computed 只在 history 变化时重算
    // 提示：computed 只读、缓存；method 每次调用都运行。不要在模板 v-for 里调用它，否则每次渲染都重算
    // 占位：固定返回 0，点“刷新”时提示的百分比恒为 0。
    successRateByMethod() {
      return 0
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
</script>
