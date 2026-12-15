<script setup>
/**
 * DashboardView.vue —— 工作台首页
 *
 * 1. 本文件教什么
 *    页面级组件的写法：用 store 派生统计数字、用 storeToRefs 解构状态、
 *    用 onMounted 拿模板 ref、用 mitt 事件总线接收跨页面的「发送完成」广播。
 * 2. 这些 API 的最小用法
 *    const { entries } = storeToRefs(historyStore); const n = ref(0);
 *    onMounted(() => inputRef.value.$el.focus()); requestBus.on('request:sent', fn)
 * 3. 本文件在数据流里起什么作用
 *    只读页面：从 history store 取 entries 显示「最近 5 条」，从 collections store
 *    取数量做统计卡片；另外提供一个「快速发送」表单，发送结果由 runner 写回 history。
 * 4. 常见错误
 *    - 直接 `const { entries } = historyStore` 解构，entries 失去响应性（2.2.4）。
 *    - 在 setup 顶层就调用 $el，此时组件还没挂载，拿到 null。
 *    - 事件总线忘了 off()，页面来回切换后同一条事件被处理多次。
 * 5. 相关文件
 *    ../stores/history.js、../composables/useRequestRunner.js、../composables/useToast.js
 * 6. 阅读顺序
 *    先读本文件的下半部分（sendQuick），再看 stores/history.js 的 add()。
 */

//
// 【十七、小结】
// 1. 工作台的目标是降低第一次使用的门槛。
// 2. 它只读 store、只发临时请求。
// 3. 跨页面通知用事件总线而非全局状态。
// 4. 会话计数一类临时状态留在组件内。
// 5. 复杂能力都指向详情页。


//
// 【十三、状态复盘】
// 1. entries / stats：来自 history store 的只读派生。
// 2. lastBroadcast：最近一次总线消息，演示用。
// 3. quick：快捷请求草稿。
// 4. quickInput：输入框模板引用。
// 5. sessionSent：会话内发送计数。
// 6. recent：最近五条历史。
// 7. runner：本页专用的请求执行器。
//
// 【十四、渲染顺序复盘】
// 1. 顶部欢迎语。
// 2. 统计卡片三枚。
// 3. 快捷发送表单。
// 4. 最近历史列表。
// 5. 环境提示。
//
// 【十五、学习路径】
// 1. 先跑一遍页面，观察点击发送后发生什么。
// 2. 再看 runner 的 onSuccess 与总线。
// 3. 接着看历史存储如何被读取。
// 4. 最后看模板与样式。
//
// 【十六、易错点补充】
// 1. onMounted 里拿不到子组件暴露的方法。
// 2. 快捷请求缺少 headers 等字段，api 层需要兜底。
// 3. 页面卸载后仍在写 sessionSent，说明清理没做。
// 4. toast 与历史重复提示，用户收到两次反馈。


//
// 【五、为什么快捷请求只支持少量字段】
// 1. 工作台的定位是「先跑起来」，不是完整编辑器。
// 2. 只需要 method 与 url 就能发绝大多数调试请求。
// 3. 请求头、参数、请求体交给详情页，避免首屏堆表单。
// 4. 用户点「在详情页打开」可以把临时请求转成正式请求。
// 5. 这是一种「引导式简化」：常用路径短，能力完整路径深。
//
// 【六、loading 与错误怎么展示】
// 1. runner 暴露 loading，按钮文案与 disabled 都依赖它。
// 2. 失败时 toast 展示错误摘要，不阻塞用户继续操作。
// 3. 为什么不在本页做完整响应视图？
//    响应体、响应头、耗时对比在详情页有专门布局。
// 4. 但成功/失败的即时反馈必须在本页出现，否则用户不知道发了没有。
// 5. 反馈优先级：按钮 loading > toast 摘要 > 详情页完整结果。
//
// 【七、最近历史为什么只取前 5 条】
// 1. 工作台是概览，条数过多会淹没快捷发送。
// 2. slice(0, 5) 返回新数组，不改动 store。
// 3. 完整历史在 /history，带筛选与重放。
// 4. 点击条目直接进入对应请求详情，形成回路。
// 5. 如果没有历史，显示引导文案而不是空白。
//
// 【八、环境切换入口】
// 1. 顶栏的全局环境切换器对工作台同样有效。
// 2. 快捷请求的 URL 也会做变量替换，{baseUrl} 可直接用。
// 3. 当前环境没有变量的提示由顶栏统一展示，本页不重复。
//
// 【九、性能与渲染】
// 1. 统计数字都是 computed，数据不变时缓存结果。
// 2. 列表 key 用历史条目 id，不用索引。
// 3. onMounted 里只做聚焦这种一次性动作。
// 4. 页面卸载时清理总线监听。
// 5. 本页没有网络请求，渲染成本可以忽略。
//
// 【十、与详情页的边界】
// 1. 工作台：发一条临时请求、看最近历史、进环境。
// 2. 详情页：编辑请求、生成 curl、查看完整响应。
// 3. 两者共用同一个 runner 与同一份历史。
// 4. 不要把详情页的草稿状态搬进工作台。
// 5. 不要把工作台的快捷逻辑复制成第二套发送实现。
//
// 【十一、常见错误】
// 1. 在 setup 顶层读 quickInput.value，此时还是 null。
// 2. 忘记 off 总线事件，切页后监听越积越多。
// 3. 直接在模板里调用 sendQuick()，每渲染一次发一次。
// 4. runner 的 onSuccess 里再手动写历史，导致重复记录。
// 5. 把 sessionSent 放进 store，刷新后语义就不对了。
//
// 【十二、练习】
// 1. 记住上次输入的方法与 URL（存 sessionStorage）。
// 2. 快捷请求支持按 Ctrl+Enter 发送。
// 3. 最近历史按方法着色。
// 4. 加一个「复制上次 URL」按钮。
// 5. 观察总线事件在页面切换后的行为。

// ────────────────────────────────────────────────────────────
// 本文件精读：工作台（Dashboard）
// 目标是让第一次打开项目的人 30 秒内发出第一个请求
// ────────────────────────────────────────────────────────────
//
// 【一、这个页面为什么存在】
// 1. 集合页是「管理」，请求页是「调试」，工作台是「快速开始」。
// 2. 新用户不知道从哪进，工作台给出三条路：
//    快捷请求、最近历史、环境切换入口。
// 3. 它不承担完整编辑能力：只发 GET/POST 之类的临时请求，
//    真正的编辑仍在 /collections/:id/requests/:id。
//
// 【二、状态清单】
// - entries：历史条目（storeToRefs 解构）。
//   为什么用 storeToRefs？直接解构 store 会丢失响应式。
// - stats：历史统计（总数/成功/失败/平均耗时），
//   派生自 entries，视图只读。
// - lastBroadcast：最近一次总线消息，仅用于演示 mitt。
// - quick：快捷请求的草稿（method + url），只有两个字段。
//   为什么用 reactive 而不是 ref？字段固定、整体替换少，
//   两个 v-model 直接绑字段更顺手。
// - quickInput：输入框的模板引用，
//   onMounted 时聚焦——首屏把焦点给最常用的控件。
// - sessionSent：本次会话发出的请求数（不持久化）。
//   为什么不用 store？它只服务本页的即时反馈，
//   放进 store 会污染全局状态。
// - recent：历史前 5 条，slice 不会改动原数组。
// - runner：useRequestRunner 实例，带 onSuccess 回调。
//   每个页面各建一个，互不干扰，也不会串 loading 状态。
//
// 【三、事件总线为什么出现】
// 1. requestBus 是 mitt 实例，属于「通知」而不是「状态」。
// 2. 请求成功时 runner 发 'request:sent'，
//    工作台监听它并刷新 lastBroadcast，用来直观展示「事件到了」。
// 3. 为什么用事件而不是 props/emit？
//    发送方和接收方不是父子组件，用总线避免层层透传。
// 4. 注意：监听必须在 onUnmounted 里 off，
//    否则 keep-alive 反复挂载会重复绑定。
//
// 【四、快捷请求链路】
// 1. sendQuick() 构造一个临时 request 形状：
//    { name, method, url, headers: [], params: [], bodyType: 'none' }
//    —— 和真实请求同构，才能复用同一个 runner 和 api。
// 2. runner.send 内部会做变量插值、拼 URL、发 fetch、写历史。
// 3. 成功后 sessionSent++，并 toast 提示。
// 4. 失败时 runner 的 error 会带出信息，本页用 toast 展示；
//    更完整的响应视图在请求详情页。
// 5. 为什么不在本页展示响应体？
//    工作台追求「一条命令就能跑通」，响应展示放到详情页，
//    避免首屏出现两块长内容互相挤压。
//
// 【五、模板区块逐个说明】
// 1. 页头：标题 + 一句说明，帮助新用户理解页面目的。
// 2. 统计卡：4 个数字全部来自 stats，不本地计算，
//    保证和 /history 页显示一致。
// 3. 快捷请求卡：方法选择 + URL 输入 + 发送按钮。
//    按钮在 loading 时禁用并显示「发送中」。
// 4. 最近历史：最多 5 条，点击整行跳详情；
//    空的时候显示 EmptyState，引导去集合页。
// 5. 环境卡：显示当前环境名和变量数，
//    点击进入 /environments 编辑。
// 6. 总线调试条：展示最近一次事件，
//    便于观察 mitt 的 emit/on 是否配对成功。
//
// 【六、样式说明】
// 1. 卡片用 grid 自适应列宽，窄屏自动单列。
// 2. 统计数字用等宽字体，跳动时宽度稳定，不抖动。
// 3. 最近历史行悬停高亮，提示可点击。
// 4. 快捷请求行在窄屏把方法选择器折到下一行。
//
// 【七、反例：这些写法会挖坑】
// 反例一：const { entries } = historyStore
//   问题：解构普通对象拿到的是值，不是 ref，页面不会更新。
//   正解：storeToRefs(historyStore)。
// 反例二：onMounted 里绑定总线却在 onUnmounted 忘记解绑
//   问题：切换页面多次后，一次 emit 触发多次回调。
// 反例三：把 loading 放进 store
//   问题：工作台和详情页同时发请求时，按钮状态互相覆盖。
// 反例四：在模板里直接调用 runner.send()
//   问题：每次渲染都调用一次，请求会重复发出。
// 反例五：把 sessionSent 也持久化
//   问题：刷新后数字不清零，用户以为发过请求。
// 反例六：最近历史直接 historyStore.entries.slice(0,5)
//   问题：能工作，但每次渲染都新建数组；用 computed 缓存更好。
//
// 【八、练习】
// 1. 给快捷请求加一个「保存为集合请求」按钮，调用 addRequest。
// 2. 把最近历史做成可点击的 5 行，跳转对应请求详情。
// 3. 给 sessionSent 加一个「清零」按钮，观察响应式更新。
// 4. 试试在 onUnmounted 里只解绑一次，控制台会看到什么。
// 5. 把总线消息格式化成时间 + 事件名 + 载荷。
//
// 【九、逐函数说明】
// - onRequestSent(payload)：总线回调，只更新 lastBroadcast。
//   保持「只记录、不做副作用」的原则，避免回调里再发请求。
// - noop()：占位函数，给某些不需要处理的回调留一个稳定引用。
// - sendQuick()：校验 URL 非空 → runner.send → toast。
//   校验放在这里而不是按钮 disabled 上，是为了给用户具体原因。
// - onMounted×2：一个聚焦输入框，一个绑定总线；
//   拆成两个回调，是因为它们关注点不同，未来可能分别移除。
// - onUnmounted：解绑总线，防止重复监听。
//
// 【十、与 Vue 2 的差异】
// - Vue 2 用 this.$refs.quickInput 聚焦；组合式里 ref(null) 直接拿 DOM。
// - 事件总线从 new Vue() 换成 mitt，更轻、更显式。
// - storeToRefs 是 Pinia 提供的能力，Vuex 时代需要 mapState。
//
// ────────────────────────────────────────────────────────────

import { computed, onMounted, onUnmounted, reactive, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import RequestMethodBadge from '@/components/RequestMethodBadge.vue'
import { METHODS } from '@/api/http'
import { requestBus, useRequestRunner } from '@/composables/useRequestRunner'
import { useToast } from '@/composables/useToast'
import { useCollectionsStore } from '@/stores/collections'
import { useEnvironmentsStore } from '@/stores/environments'
import { useHistoryStore } from '@/stores/history'
import { formatDuration, formatTime, truncate } from '@/utils/format'

const collectionsStore = useCollectionsStore()
const historyStore = useHistoryStore()
const environments = useEnvironmentsStore()
const { push: pushToast } = useToast()

/**
 * @impl VUE3-2.2.4 这里实现了 storeToRefs：解构 store 时必须经过它，
 * 拿到的才是「跟着 store 走的 ref」；直接解构会得到一个快照式的普通值，
 * 后续 history 里新增条目，这里的 recent 永远不会更新。
 */
const { entries, stats } = storeToRefs(historyStore)

/**
 * @impl VUE3-2.1.1 这里实现了 ref 的创建与使用：ref 适合放基本类型或「整体替换」的对象。
 * lastBroadcast 会被事件回调整体替换，用 ref 最直接；读取时必须 .value。
 */
const lastBroadcast = ref(null)

const quick = reactive({ method: 'GET', url: 'https://httpbin.org/get' })
const quickInput = ref(null)

/**
 * 页面作用域外的计数器：模块只求值一次，所以组件卸载再挂载时数字不会归零。
 * 放在这里是为了对照「组件状态」和「模块状态」的区别，也顺便说明为什么
 * 组合式 API 里的状态必须声明在 setup 内部（否则会变成全局单例）。
 */
const sessionSent = ref(0)

const runner = useRequestRunner({
  // 预览函数返回「还没拼装」的原始输入，debounce 与变量替换都在 hook 内部完成
  preview: () => ({ url: quick.url, baseUrl: environments.active?.baseUrl ?? '', params: [] }),
})

// runner 是普通对象，它里面的 loading / error / urlPreview 仍然是 ref。
// 普通对象不会自动解包，模板里直接写 runner.loading 会把整个 ref 当布尔值（恒为真），
// 所以这里先解构到顶层：模板只对顶层 ref 自动解包，脚本中仍按 .value 使用。
const { loading, error, urlPreview, staleReason } = runner

const recent = computed(() => entries.value.slice(0, 5))

/**
 * @impl VUE3-7.4.3 这里实现了 mitt 事件总线：runner 在任意页面发完请求都会
 * emit('request:sent')，工作台通过 on() 收到广播、更新「最近一次发送」。
 * 注意 on 与 off 必须用**同一个函数引用**，所以回调要先定义成具名函数。
 */
function onRequestSent(payload) {
  sessionSent.value += 1
  lastBroadcast.value = payload
}

function noop() {
  // 预留的第二个监听：演示 off 需要成对注销，这里不做任何事
}

/**
 * @impl VUE3-5.1.2 这里实现了 onMounted：模板 ref 在挂载完成后才指向真实元素。
 * AppInput 的根元素是原生 input，所以通过 $el 拿到它并自动聚焦，
 * 在 setup 顶层写 quickInput.value.focus() 会因为还是 null 而报错。
 */
onMounted(() => {
  quickInput.value?.$el?.focus()
})

onMounted(() => {
  requestBus.on('request:sent', onRequestSent)
  requestBus.on('runner:disposed', noop)
})

onUnmounted(() => {
  // 不留僵尸监听：页面销毁时把两个事件都注销掉
  requestBus.off('request:sent', onRequestSent)
  requestBus.off('runner:disposed', noop)
})

async function sendQuick() {
  const url = quick.url.trim()
  if (!url) {
    pushToast('先填一个 URL', 'warn')
    return
  }
  const response = await runner.send(
    { method: quick.method, url, headers: [], params: [], body: '', bodyType: 'none' },
    { baseUrl: environments.active?.baseUrl ?? '', requestName: `工作台快速发送 · ${quick.method}` },
  )
  if (response.ok) pushToast(`已收到响应 ${response.status}`, 'ok')
  else pushToast(response.error || '请求失败', 'error')
}
</script>

<template>
  <div class="dashboard">
    <header class="dashboard__head">
      <div>
        <h1 class="dashboard__title">工作台</h1>
        <p class="dashboard__hint">当前环境：{{ environments.active?.name || '未选择' }}。发出去的每一条请求都会自动写进历史。</p>
      </div>
      <div class="dashboard__head-actions">
        <RouterLink class="link-button" to="/collections">打开集合</RouterLink>
        <RouterLink class="link-button link-button--quiet" to="/history">查看历史</RouterLink>
      </div>
    </header>

    <section class="dashboard__stats">
      <article class="stat-card">
        <p class="stat-card__label">集合</p>
        <p class="stat-card__value">{{ collectionsStore.collections.length }}</p>
        <p class="stat-card__hint">{{ collectionsStore.totalRequests }} 条请求</p>
      </article>
      <article class="stat-card">
        <p class="stat-card__label">历史</p>
        <p class="stat-card__value">{{ stats.total }}</p>
        <p class="stat-card__hint">成功 {{ stats.ok }} · 失败 {{ stats.failed }}</p>
      </article>
      <article class="stat-card">
        <p class="stat-card__label">平均耗时</p>
        <p class="stat-card__value">{{ formatDuration(stats.avgMs) }}</p>
        <p class="stat-card__hint">统计范围：全部历史</p>
      </article>
      <article class="stat-card">
        <p class="stat-card__label">本次会话发送</p>
        <p class="stat-card__value">{{ sessionSent }}</p>
        <p class="stat-card__hint">来自 mitt 广播</p>
      </article>
    </section>

    <AppPanel title="快速发送" subtitle="不建集合也能直接发一条请求，适合验证环境变量是否生效">
      <form class="quick" @submit.prevent="sendQuick">
        <div class="quick__row">
          <select v-model="quick.method" class="quick__method" aria-label="请求方法">
            <option v-for="method in METHODS" :key="method" :value="method">{{ method }}</option>
          </select>
          <AppInput
            ref="quickInput"
            v-model="quick.url"
            placeholder="https://httpbin.org/get 或 /get"
          />
          <AppButton type="submit" :busy="loading" :disabled="loading">
            {{ loading ? '发送中' : '发送' }}
          </AppButton>
        </div>
        <p class="quick__preview">实际请求：<code>{{ urlPreview }}</code></p>
        <p v-if="staleReason" class="quick__stale">{{ staleReason }}</p>
        <p v-if="error" class="quick__error">{{ error }}</p>
        <p v-if="lastBroadcast" class="quick__broadcast">
          最近一次广播：{{ lastBroadcast.method }} {{ truncate(lastBroadcast.url, 42) }}
          <span class="quick__broadcast-time">{{ lastBroadcast.durationMs }}ms</span>
        </p>
      </form>
    </AppPanel>

    <AppPanel title="最近的历史" subtitle="最新的 5 条，完整列表在历史页">
      <template #actions>
        <RouterLink class="link-button link-button--quiet" to="/history">全部</RouterLink>
      </template>
      <EmptyState v-if="!recent.length" title="还没有发送记录" hint="先在工作台发一条试试，成功或失败都会记下来" />
      <ul v-else class="recent">
        <li v-for="entry in recent" :key="entry.id" class="recent__row">
          <RequestMethodBadge :method="entry.method" />
          <span class="recent__name">{{ entry.requestName || '未命名请求' }}</span>
          <code class="recent__url">{{ truncate(entry.url, 46) }}</code>
          <span class="recent__meta">{{ formatTime(entry.startedAt) }} · {{ formatDuration(entry.durationMs) }}</span>
          <span class="recent__status" :class="entry.ok ? 'is-ok' : 'is-bad'">{{ entry.ok ? entry.status : entry.error }}</span>
        </li>
      </ul>
    </AppPanel>
  </div>
</template>

<style scoped>
.dashboard {
  display: grid;
  gap: 18px;
}

.dashboard__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.dashboard__title {
  margin: 0;
  font-size: 24px;
}

.dashboard__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.dashboard__head-actions {
  display: flex;
  gap: 8px;
}

.dashboard__stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 12px;
}

.stat-card {
  padding: 14px 16px;
  border: 1px solid var(--line);
  border-radius: 10px;
  background: var(--surface);
}

.stat-card__label {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.stat-card__value {
  margin: 6px 0 4px;
  font-size: 26px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}

.stat-card__hint {
  margin: 0;
  font-size: 12px;
  color: var(--muted);
}

.quick__row {
  display: grid;
  grid-template-columns: 108px minmax(0, 1fr) auto;
  gap: 8px;
}

.quick__method {
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

.quick__preview,
.quick__stale,
.quick__error,
.quick__broadcast {
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.quick__preview code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  word-break: break-all;
}

.quick__stale {
  color: var(--warn);
}

.quick__error {
  color: var(--danger);
}

.quick__broadcast-time {
  margin-left: 6px;
  color: var(--muted);
}

.recent {
  margin: 0;
  padding: 0;
  list-style: none;
}

.recent__row {
  display: grid;
  grid-template-columns: 64px minmax(120px, 0.6fr) minmax(0, 1.4fr) auto 64px;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px dashed var(--line);
  font-size: 13px;
}

.recent__row:first-child {
  border-top: 0;
}

.recent__name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
}

.recent__meta {
  color: var(--muted);
  font-size: 12px;
  white-space: nowrap;
}

.recent__status {
  text-align: right;
  font-variant-numeric: tabular-nums;
}

.recent__status.is-ok {
  color: var(--ok);
}

.recent__status.is-bad {
  color: var(--danger);
}
</style>
