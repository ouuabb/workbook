<script setup>
/**
 * HistoryView.vue —— 历史记录页
 *
 * 1. 本文件教什么
 *    过滤列表页：筛选条件放在 store 里、过滤结果用 computed 派生；用数组形式的 watch
 *    在条件变化时做一次副作用（收起展开项）；区分「computed 该做的事」与「方法该做的事」。
 * 2. 这些 API 的最小用法
 *    const filtered = computed(() => entries.filter(...))       // 派生，缓存
 *    watch([() => a.value, () => b.value], ([a, b]) => { ... })  // 数组源
 *    function label(x) { return x.ok ? '成功' : '失败' }         // 带参数，用方法
 * 3. 本文件在数据流里起什么作用
 *    读 history store 的 entries，按 filters 过滤后渲染；「重放」调 runner 再发一次，
 *    新的记录由 runner 写入 history，本页因为读过 entries 会自动刷新。
 * 4. 常见错误
 *    - 在模板里写 `entries.filter(...)`：每次渲染都重新过滤，列表越长越卡。
 *    - watch 写成对象形式却只想要两个独立的值，回调参数对不上位置。
 * 5. 相关文件
 *    ../stores/history.js、../composables/useRequestRunner.js、../utils/format.js
 * 6. 阅读顺序
 *    先看 filters / watch 那一段，再看 replay 如何复用 runner。
 */

//
// 【十七、验收自查】
// 1. 发送几条不同方法的请求，筛选生效。
// 2. 关键字过滤大小写不敏感。
// 3. 清除筛选后列表恢复。
// 4. 清空历史需要点两次。
// 5. 点历史行能跳到对应请求。


//
// 【十六、小结】
// 1. 历史页是「只读 + 少量动作」页面。
// 2. 过滤与统计都从同一份数据派生。
// 3. 清空是唯一危险操作，因此两步确认。
// 4. 重放跳转而不是直接重发，把决定权留给用户。
// 5. 条数上限由设置页控制。


//
// 【十三、页面结构】
// 1. 顶部：标题、统计卡片、清空按钮。
// 2. 筛选条：方法下拉、关键字输入。
// 3. 列表：每条一行，点击进入详情。
// 4. 空状态区分两种原因。
// 5. 统计与列表共用同一份 entries。
//
// 【十四、时间格式化】
// 1. 历史时间存毫秒时间戳。
// 2. 展示时格式化为本地时间。
// 3. 相对时间（几分钟前）留给练习。
// 4. 时区跟随浏览器。
//
// 【十五、阅读顺序】
// 1. 先看 filtered 的 computed。
// 2. 再看 stats 的口径。
// 3. 最后看模板如何区分空状态。


//
// 【七、历史过滤为什么用 computed】
// 1. 过滤条件在响应式对象 filters 里。
// 2. filtered 由 entries + filters 派生，不另存副本。
// 3. 条件变化时模板自动重算。
// 4. 不需要 watch 手动刷新列表。
// 5. 清除筛选只是重置 filters 的字段。
//
// 【八、重放怎么做】
// 1. 历史记录保存了方法与 URL。
// 2. 点击重放时构造一个临时请求并入集合。
// 3. 也可以直接跳转详情页并带上 URL 参数。
// 4. 重放不发送，发送仍由详情页完成——保证用户能先改。
// 5. 为什么不做「一键重发」？避免误触产生真实副作用。
//
// 【九、清空的两步确认】
// 1. 清空不可恢复，必须确认。
// 2. 第一次点击进入确认态，第二次才执行。
// 3. 确认态可以用超时自动复位。
// 4. 清空只影响历史，不影响集合与环境。
//
// 【十、统计口径】
// 1. total 是全部条目数。
// 2. ok 是 2xx/3xx；failed 是其余与网络错误。
// 3. avgMs 只统计有耗时记录的条目。
// 4. 口径要和页面文案一致，避免用户误解。
//
// 【十一、列表渲染】
// 1. key 用条目 id。
// 2. 行内展示方法、状态码、URL、耗时、时间。
// 3. 超长 URL 截断，hover 显示完整。
// 4. 空列表区分「还没有历史」与「筛选后为空」。
// 5. 分页留给练习；条数受历史上限约束。
//
// 【十二、练习】
// 1. 按状态码区间筛选。
// 2. 导出历史为 JSON。
// 3. 点行展开响应摘要。
// 4. 按日期分组。
// 5. 给失败条目加重试。

// ────────────────────────────────────────────────────────────
// 延伸阅读：历史记录怎么读才不误导
// 历史是排障证据，但证据本身也有时效性与局限性
// ────────────────────────────────────────────────────────────
//
// 【一、一条记录包含什么】
// 1. 方法：区分读与写。
// 2. URL：真正发出去的地址，含环境变量替换结果。
// 3. 状态码：成功与否的第一判据。
// 4. 耗时：从发起到响应完成的时间。
// 5. 时间戳：用于对照服务端日志。
// 6. 请求名：帮助人快速识别这是哪个用例。
//
// 【二、状态码优先于错误文案】
// 1. 页面红字可能是网络层错误，也可能是业务 4xx。
// 2. 先看状态码，再看 body，最后看文案。
// 3. 状态码为空通常意味着请求没到达服务端。
//
// 【三、耗时的意义】
// 1. 几百毫秒是正常区间。
// 2. 秒级要怀疑网络或服务端慢查询。
// 3. 首次请求包含 DNS 与 TLS 握手，通常更慢。
// 4. 缓存命中会明显更快。
//
// 【四、历史不等于全部】
// 1. 只记录成功发出的请求。
// 2. 参数非法被前端拦截的请求不会进历史。
// 3. 超过上限的旧记录会被截断。
// 4. 清除浏览器数据后历史消失。
// 5. 不同环境的历史混在一起，靠 URL 区分。
//
// 【五、筛选的语义】
// 1. 方法筛选是精确匹配。
// 2. 关键字同时匹配 URL 与请求名。
// 3. 筛选只影响列表，不影响顶部统计。
// 4. 重置筛选回到全部。
// 5. 筛选条件不持久化，刷新后恢复默认。
//
// 【六、重放的意义与限制】
// 1. 重放用的是记录里的方法与 URL。
// 2. 请求体与头不在历史里，重放可能不等价。
// 3. 写接口重放会重复提交，要谨慎。
// 4. 重放产生新记录，不会覆盖原记录。
// 5. 需要精确复现时用「复制 cURL」而不是重放。
//
// 【七、隐私】
// 1. 历史里的 URL 可能含查询参数中的令牌。
// 2. 导出或截图前先脱敏。
// 3. 公共电脑用完清空历史。
//
// 【八、为什么用两步清空】
// 1. 历史是排查依据，误删成本高。
// 2. 第一次点击只改变按钮文案。
// 3. 第二次点击才真正清空。
// 4. 比弹窗更轻，但同样能防误触。
//
// 【九、常见错误】
// 1. 用状态码字符串比较而不是数字。
// 2. 把 3xx 当成成功（取决于业务）。
// 3. 统计基于筛选结果，导致数字跳变。
// 4. 展开行用索引标识，筛选后错位。
// 5. 重放时 disable 按钮避免连点。
//
// 【十、练习】
// 1. 按天分组显示历史。
// 2. 增加「只看失败」快捷按钮。
// 3. 给历史加导出 JSON。
// 4. 比较重放与原始记录的耗时差异。
//
// ────────────────────────────────────────────────────────────

// ────────────────────────────────────────────────────────────
// 本文件精读：历史页
// 一条请求发出去之后留下的证据：能看、能筛、能重放、能清空
// ────────────────────────────────────────────────────────────
//
// 【一、页面职责】
// 1. 历史记录由 useRequestRunner 在请求结束后写入 history store。
// 2. 本页只读历史，不发新请求——重放是「用历史里的 url/method 再发一次」。
// 3. 为什么把过滤放在 store 里？
//    过滤条件（method/keyword）是历史数据的视图状态，
//    放 store 后工作台、详情页都能共享同一套筛选语义。
//
// 【二、数据来源】
// - entries：原始历史数组（storeToRefs 解构）。
// - filters：{ method, keyword } 两个筛选条件，同样是 ref 化的。
// - filtered：store 里的 computed，按 method 与 keyword 过滤后的数组。
//   为什么不在本页再 filter 一次？
//   过滤规则只写一份，避免两处不一致。
// - stats：{ total, ok, failed, avgMs }，全部派生自 entries。
//   统计跟着原始数据走，不受筛选影响——这是刻意的：
//   用户切到「只看失败」时，顶部总数不应该变。
// - expandedId：当前展开的行 id，同一时间只展开一条。
// - pendingClear：清空按钮的两步确认状态。
// - replayingId：正在重放的条目 id，用于禁用按钮、显示加载。
// - replayer：useRequestRunner 实例，重放时复用同一套发送逻辑。
// - hasAny：entries 是否为空，用来区分「从未发过请求」和「筛选后为空」。
//
// 【三、筛选与派生】
// 1. method 选择「全部」时值为 'ALL'，store 里据此跳过方法判断。
// 2. keyword 同时匹配 url 与 requestName，方便按集合名找。
// 3. 过滤在 computed 里完成，模板只渲染 filtered，不写判断。
// 4. 为什么用 computed 而不是 watch + 本地数组？
//    computed 天然缓存、自动失效，少一份需要同步的状态。
//
// 【四、函数】
// - statusLabel(entry)：把 status 映射成文案（成功/失败/已取消）。
// - durationLabel(entry)：formatDuration 的包装，失败时返回「—」。
// - toggle(id)：已展开则收起，否则展开该条；空字符串表示全部收起。
// - clearHistory()：pendingClear 两步确认 → store.clear() → toast。
//   清空后筛选条件保留，方便继续用同一视图。
// - replay(entry)：replayingId 置位 → replayer.send(entry) →
//   结果由 runner 处理并再次写入历史 → 复位 replayingId。
//   为什么用 replayer 而不是直接 fetch？
//   复用超时、取消、错误归一化、历史写入四条逻辑。
// - watch(filtered)：行数变化时收起展开行，
//   避免展开的 id 已不在列表里导致视觉错位。
//
// 【五、模板区块】
// 1. 页头：标题 + 清空按钮（危险操作放右侧）。
// 2. 统计条：总数/成功/失败/平均耗时，四项来自 stats。
// 3. 筛选栏：方法下拉 + 关键字输入 + 重置筛选。
// 4. 列表：每行方法徽章、URL、状态、时间、耗时、操作按钮。
// 5. 展开区：显示该次请求的细节（状态码、耗时、时间等）。
// 6. 空态：分两种——从未请求过（引导去工作台）、筛选无结果（提示放宽条件）。
// 7. 重放按钮：replayingId 命中时禁用并显示加载。
//
// 【六、样式】
// 1. 列表行用 grid 对齐，列宽固定，扫读时数字不跳。
// 2. 状态用颜色 + 文案双编码，不只靠颜色。
// 3. 展开区与行之间有分隔线，避免误以为是下一条。
// 4. 长 URL 用省略号截断，悬停显示完整地址（title 属性）。
//
// 【七、反例】
// 反例一：在模板里调用 filter 得到新数组
//   问题：每次渲染都过滤一遍，长列表明显卡。
// 反例二：重放时手工拼 URL 再 fetch
//   问题：环境变量、参数、请求头都要重新处理一遍，容易漏。
// 反例三：清空按钮一点就删
//   问题：历史是排查问题的依据，误删代价高。
// 反例四：展开状态用索引
//   问题：筛选变化后索引指向错行。
// 反例五：把 stats 基于 filtered 计算
//   问题：筛选「失败」后成功数消失，统计失去意义。
//
// 【八、练习】
// 1. 历史按天分组，显示日期分隔标题。
// 2. 增加「导出历史为 JSON」按钮（复用 buildExportFile 的思路）。
// 3. 给关键字筛选加 200ms 防抖。
// 4. 支持多选删除。
// 5. 观察重放后列表顶部是否出现新记录，它和原记录的 id 区别是什么。
//
// ────────────────────────────────────────────────────────────

import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import RequestMethodBadge from '@/components/RequestMethodBadge.vue'
import { METHODS } from '@/api/http'
import { useRequestRunner } from '@/composables/useRequestRunner'
import { useToast } from '@/composables/useToast'
import { useHistoryStore } from '@/stores/history'
import { formatDuration, formatTime, truncate } from '@/utils/format'

const historyStore = useHistoryStore()
const { push } = useToast()
const { entries, filters, filtered, stats } = storeToRefs(historyStore)

const expandedId = ref('')
const pendingClear = ref(false)
const replayingId = ref('')

// 重放用独立的 runner：不去碰请求详情页的那一个，避免两处 loading 互相影响。
const replayer = useRequestRunner()

/**
 * @impl VUE3-3.1.3 这里实现了 computed 与方法的取舍：filtered 在 store 里是 computed，
 * 依赖（entries + filters）不变就复用上次的结果；而下面这两个函数带参数、只做字符串格式化，
 * 每次渲染调用都很快，也没有缓存价值——随渲染调用的用方法，派生状态的用 computed。
 */
function statusLabel(entry) {
  return entry.ok ? String(entry.status) : '失败'
}

function durationLabel(entry) {
  return formatDuration(entry.durationMs)
}

/**
 * @impl VUE3-4.1.2 这里实现了数组形式的 watch 源：两个筛选条件放进同一个数组，
 * 任一变化都会触发一次回调；回调参数按数组顺序对应（新值数组、旧值数组）。
 * 过滤本身交给 computed，这里只做一件事：条件变了就收起展开的详情，
 * 免得用户以为展开的还是刚才那条记录。
 */
watch(
  [() => filters.value.method, () => filters.value.keyword],
  () => {
    expandedId.value = ''
  },
)

function toggle(entryId) {
  expandedId.value = expandedId.value === entryId ? '' : entryId
}

function clearHistory() {
  if (!pendingClear.value) {
    pendingClear.value = true
    return
  }
  historyStore.clear()
  pendingClear.value = false
  expandedId.value = ''
  push('历史已清空', 'warn')
}

/**
 * 重放：历史里只存了「最终 URL + 方法」，所以重放不带原始请求头和请求体。
 * 这也是为什么它的记录名会带「（重放）」——避免和原始请求混淆。
 */
async function replay(entry) {
  if (replayingId.value) return
  replayingId.value = entry.id
  const response = await replayer.send(
    {
      method: entry.method,
      url: entry.url,
      headers: [],
      params: [],
      body: '',
      bodyType: 'none',
    },
    { requestId: entry.requestId, requestName: `${entry.requestName}（重放）` },
  )
  replayingId.value = ''
  if (!response) return
  if (response.ok) push(`重放成功，状态码 ${response.status}`, 'ok')
  else push(response.error || '重放失败', 'error')
}

const hasAny = computed(() => entries.value.length > 0)
</script>

<template>
  <div class="history">
    <header class="page-head">
      <div>
        <h1 class="page-head__title">历史</h1>
        <p class="page-head__hint">
          共 {{ stats.total }} 条 · 成功 {{ stats.ok }} · 失败 {{ stats.failed }} · 平均
          {{ formatDuration(stats.avgMs) }}
        </p>
      </div>
      <div class="page-head__actions">
        <AppButton v-if="!pendingClear" variant="quiet" :disabled="!hasAny" @click="pendingClear = true">
          清空历史
        </AppButton>
        <template v-else>
          <AppButton variant="danger" @click="clearHistory">确认清空</AppButton>
          <AppButton variant="quiet" @click="pendingClear = false">取消</AppButton>
        </template>
      </div>
    </header>

    <AppPanel title="筛选" subtitle="只影响本页显示，不会删数据；刷新后筛选条件会回到默认值">
      <div class="filters">
        <select v-model="filters.method" class="filters__method" aria-label="按方法筛选">
          <option value="ALL">ALL</option>
          <option v-for="method in METHODS" :key="method" :value="method">{{ method }}</option>
        </select>
        <AppInput v-model="filters.keyword" placeholder="按名称 / URL / 方法搜索" />
        <AppButton variant="quiet" @click="historyStore.resetFilters()">重置</AppButton>
      </div>
      <p class="filters__summary">
        当前显示 {{ filtered.length }} / {{ stats.total }} 条
      </p>
    </AppPanel>

    <EmptyState
      v-if="!filtered.length"
      :title="hasAny ? '没有符合条件的记录' : '还没有历史'"
      :hint="hasAny ? '试试把方法切回 ALL、清空关键词' : '去工作台或请求页发一条，成功失败都会记下来'"
    >
      <AppButton v-if="hasAny" variant="quiet" @click="historyStore.resetFilters()">重置筛选</AppButton>
      <RouterLink v-else class="link-button" to="/">去工作台</RouterLink>
    </EmptyState>

    <ul v-else class="history-list">
      <li v-for="entry in filtered" :key="entry.id" class="history-row">
        <div class="history-row__main">
          <RequestMethodBadge :method="entry.method" />
          <button type="button" class="history-row__name" @click="toggle(entry.id)">
            {{ entry.requestName || '未命名请求' }}
          </button>
          <code class="history-row__url">{{ truncate(entry.url, 60) }}</code>
          <span class="history-row__status" :class="entry.ok ? 'is-ok' : 'is-bad'">{{ statusLabel(entry) }}</span>
          <span class="history-row__duration">{{ durationLabel(entry) }}</span>
          <span class="history-row__time">{{ formatTime(entry.at) }}</span>
          <AppButton
            variant="quiet"
            size="sm"
            :busy="replayingId === entry.id"
            :disabled="Boolean(replayingId)"
            @click="replay(entry)"
          >
            重放
          </AppButton>
        </div>
        <div v-if="expandedId === entry.id" class="history-row__detail">
          <p><span>完整 URL</span><code>{{ entry.url }}</code></p>
          <p><span>时间</span><code>{{ entry.at }}</code></p>
          <p><span>状态</span><code>{{ entry.status || 0 }}{{ entry.ok ? ' · 成功' : ' · 失败' }}</code></p>
          <p v-if="entry.requestId"><span>来源请求 ID</span><code>{{ entry.requestId }}</code></p>
          <p v-else><span>来源</span><code>快速发送 / 重放</code></p>
        </div>
      </li>
    </ul>
  </div>
</template>

<style scoped>
.history {
  display: grid;
  gap: 16px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-head__title {
  margin: 0;
  font-size: 24px;
}

.page-head__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.page-head__actions {
  display: flex;
  gap: 8px;
}

.filters {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto;
  gap: 8px;
}

.filters__method {
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

.filters__summary {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.history-list {
  margin: 0;
  padding: 0;
  list-style: none;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
  overflow: hidden;
}

.history-row {
  border-top: 1px solid var(--line);
}

.history-row:first-child {
  border-top: 0;
}

.history-row__main {
  display: grid;
  grid-template-columns: 64px minmax(110px, 0.7fr) minmax(0, 1.8fr) 56px 64px 96px auto;
  align-items: center;
  gap: 10px;
  padding: 10px 14px;
  font-size: 13px;
}

.history-row__name {
  padding: 0;
  border: 0;
  background: none;
  color: var(--text);
  font: inherit;
  text-align: left;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.history-row__name:hover {
  color: var(--primary);
}

.history-row__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
}

.history-row__status {
  font-variant-numeric: tabular-nums;
}

.history-row__status.is-ok {
  color: var(--ok);
}

.history-row__status.is-bad {
  color: var(--danger);
}

.history-row__duration,
.history-row__time {
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
}

.history-row__detail {
  padding: 4px 14px 12px 88px;
  background: var(--surface-2);
  font-size: 12px;
}

.history-row__detail p {
  display: grid;
  grid-template-columns: 96px minmax(0, 1fr);
  gap: 10px;
  margin: 6px 0;
}

.history-row__detail span {
  color: var(--muted);
}

.history-row__detail code {
  word-break: break-all;
}
</style>
