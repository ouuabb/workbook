<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <router-link
          class="route-note"
          :to="{ name: 'collection-detail', params: { collectionId: $route.params.collectionId } }"
        >
          ← 返回集合
        </router-link>
        <h2 class="page-title">{{ request ? request.name : '请求不存在' }}</h2>
        <p class="page-subtitle" v-if="request && collection">
          {{ collection.name }} · {{ draft.method }} {{ draft.url }} · 当前环境 {{ activeEnvironmentName }}
        </p>
      </div>

      <div class="toolbar" v-if="request">
        <!-- 还原/保存/发送都调本组件 methods 或子组件事件，不向上摸 $parent。 -->
        <button class="btn btn-sm btn-ghost" type="button" @click="resetDraft">还原</button>
        <button class="btn btn-sm" type="button" @click="saveDraft">保存请求</button>
        <AppButton variant="primary" :loading="isSending" :disabled="isSending" @pressed="send">发送</AppButton>
        <AppButton v-if="isSending" variant="danger" @pressed="cancelRequest">取消</AppButton>
      </div>
    </div>

    <EmptyState
      v-if="!request"
      title="请求不存在"
      hint="它可能已被删除，或地址里的 requestId 有误。"
    >
      <AppButton size="sm" variant="primary" @pressed="backToCollection">返回集合</AppButton>
    </EmptyState>

    <template v-else>
      <p class="route-note">
        最终 baseUrl：<span class="mono">{{ resolvedBaseUrl || '（空）' }}</span>
        <span v-if="dirty" class="danger-text"> · 草稿有未保存修改</span>
      </p>

      <div class="split">
        <div class="stack">
          <AppPanel
            title="请求配置"
            desc="修改只作用于草稿；点“保存请求”才写回集合，点“发送”用当前草稿。"
          >
            <!-- TODO [阶段 8 · 组件通信] @todo VUE3-8.1.3
                 目标：用作用域插槽自定义面板标题，同时复用子组件暴露的 fallback/desc
                 输入：AppPanel 的 title 插槽向上暴露 { fallback, desc }
                 输出：标题显示“默认标题（草稿）”并带 desc；不传插槽时回落到默认标题
                 验收：请求详情页“请求配置”标题带“（草稿）”后缀；把 <template #title> 删掉后显示普通标题、无控制台报错
                 提示：Vue 2 用 slot-scope="props" 或 v-slot:title="{ fallback, desc }"，与 Vue 3 的 #title 同义；插槽内容在父作用域编译
                 占位：自定义标题块已移除，面板显示默认标题。 -->

            <div class="grid grid-2">
              <AppInput v-model="draft.name" label="请求名称" :error="errors.name" />
              <label class="field">
                <span class="field-label">方法</span>
                <select v-model="draft.method" class="select">
                  <option v-for="method in methods" :key="method" :value="method">{{ method }}</option>
                </select>
              </label>
            </div>

            <AppInput
              v-model="draft.url"
              label="请求路径"
              placeholder="/get 或 https://绝对地址"
              :error="errors.url"
              hint="相对路径会拼上集合 baseUrl；https:// 开头则忽略 baseUrl。"
            />

            <div class="grid grid-2">
              <label class="field">
                <span class="field-label">请求体类型</span>
                <select v-model="draft.bodyType" class="select">
                  <option v-for="option in bodyTypes" :key="option.value" :value="option.value">
                    {{ option.label }}
                  </option>
                </select>
                <span class="field-hint">{{ currentBodyTypeHint }}</span>
              </label>
              <div class="field">
                <span class="field-label">超时</span>
                <span class="detail-value">{{ timeoutMs }} ms（在设置里修改）</span>
                <span class="field-hint">GET / HEAD 不会发送请求体。</span>
              </div>
            </div>

            <label class="field">
              <span class="field-label">请求体</span>
              <textarea
                v-model="draft.body"
                class="textarea"
                rows="5"
                :disabled="!bodyEnabled"
                placeholder="JSON 或纯文本；GET 请求会被忽略"
              ></textarea>
              <span class="field-hint" v-if="!bodyEnabled">当前方法不发送请求体。</span>
            </label>
          </AppPanel>

          <AppPanel title="Headers" desc="只发送勾选启用的行；同名 key 后写覆盖先写">
            <KeyValueEditor v-model="draft.headers" key-placeholder="Header" value-placeholder="值" />
          </AppPanel>

          <AppPanel title="Query 参数" desc="发送时按启用行拼到 URL 上，值会做 URL 编码">
            <KeyValueEditor v-model="draft.params" key-placeholder="参数名" value-placeholder="参数值" />
          </AppPanel>

          <AppPanel v-if="requestHistory.length > 0" title="最近几次发送" desc="来自 history 模块，只读快照">
            <div class="list">
              <div v-for="entry in requestHistory" :key="entry.id" class="list-item">
                <span :class="['pill', entry.ok ? 'status-ok' : 'status-error']">
                  {{ entry.status }}
                </span>
                <span class="list-item-main">
                  <span class="list-title">{{ entry.method }} {{ entry.url }}</span>
                  <span class="list-meta">{{ entry.at | formatTime }} · {{ entry.durationMs | formatDuration }}</span>
                </span>
                <span class="list-aside">
                  <AppButton size="sm" @pressed="replay(entry)">重放</AppButton>
                </span>
              </div>
            </div>
          </AppPanel>
        </div>

        <div class="stack">
          <ResponsePanel :result="lastResult" :pending="isSending" @retry="send" />

          <AppPanel title="发送上下文" desc="失败时也能从这些字段判断问题出在哪一层">
            <div class="detail-grid">
              <span class="detail-key">集合</span>
              <span class="detail-value">{{ collection.name }}</span>
              <span class="detail-key">集合 baseUrl</span>
              <span class="detail-value mono">{{ collection.baseUrl }}</span>
              <span class="detail-key">环境</span>
              <span class="detail-value">{{ activeEnvironmentName }}</span>
              <span class="detail-key">超时</span>
              <span class="detail-value">{{ timeoutMs }} ms</span>
              <span class="detail-key">历史保留</span>
              <span class="detail-value">最近 {{ historyLimit }} 条</span>
            </div>
          </AppPanel>
        </div>
      </div>
    </template>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   请求详情：草稿与 store 分离、发送请求、取消、把“发送结果”交给响应面板、离开前的未保存拦截。
 * API / 语法最小用法：
 *   mixins: [requestRunner, toastMixin]
 *   await this.sendRequest({ collectionId, requestId, requestName, method, url, collectionBaseUrl, params, headers, body, bodyType })
 *   beforeRouteLeave(to, from, next) { next(false) 可以取消导航 }
 * 在数据流里起什么作用：
 *   store 里的 request → 草稿；点发送 → runner 拼 URL 并 fetch → lastResult → 响应面板；
 *   runner 同时把快照写入 history；点保存 → dispatch collections/saveRequest 写回 store。
 * 常见错误：
 *   1. 发送时读 this.request 而不是草稿：用户改了参数却没保存，发出去的是旧配置；
 *   2. 把 lastResult 放进 Vuex：响应只属于本页面，放全局会让“切换页面后还在”造成误导；
 *   3. 离开守卫里忘了 next(false)：确认框点了取消，导航仍继续，草稿丢失；
 *   4. 自己在视图里再 dispatch 一次 history/record：runner 已经写入，会重复两条记录。
 * 相关文件：
 *   src/mixins/requestRunner.js、src/api/http.js、src/components/ResponsePanel.vue、src/views/HistoryView.vue。
 * 阅读顺序：
 *   src/api/http.js → src/mixins/requestRunner.js → 本文件 → src/views/HistoryView.vue。
 */

import { mapGetters } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import KeyValueEditor from '@/components/KeyValueEditor.vue'
import ResponsePanel from '@/components/ResponsePanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import requestRunner from '@/mixins/requestRunner'
import { toastMixin, toastBus } from '@/mixins/toastMixin'
import { resolveUrl } from '@/api/http'

/*
 * ── 逐段导读：为什么请求详情要维护一份“草稿” ───────────────────
 *
 * 【1】store 是“已保存的事实”，草稿是“用户正在编辑的意图”。
 *   两者分开，用户改了输入框但没点保存时，其它页面（集合详情、历史）看到的仍是旧配置。
 *   如果直接把 v-model 绑到 this.request（getter 返回的 store 对象），编辑会立刻污染 store：
 *   用户只是把 URL 改到一半，历史里的旧记录、集合列表的摘要就都变了，而且无法“取消”。
 *
 * 【2】草稿的切换时机：created 时 loadDraft()，watch('$route.params.requestId') 时再 loadDraft()。
 *   同一个组件实例被复用时（/requests/a → /requests/b），created 不会重跑，只有 watch 会。
 *   这也是为什么不能把“取数据”只写在 created 里：Vue Router 复用组件是常态。
 *
 * 【3】dirty 用 JSON.stringify 比较，而不是逐字段比较。
 *   字段有 headers/params 两个数组，逐字段写会漏掉数组顺序、行内 id、enabled 的变化；
 *   草稿与快照都只含可序列化原始值，序列化比较足够且实现短。
 *   局限：键顺序不同会被判为“脏”，但 loadDraft 用同样的复制顺序，正常路径不会抖动。
 *
 * 【4】send() 读取的是草稿，不是 store。
 *   用户改了参数没保存就点发送，应该发送“眼前看到的配置”，否则会困惑“为什么发出去的是旧的”。
 *   发送结果 lastResult 也留在组件里：它只属于这一次交互，放进 Vuex 会让切换页面后仍残留。
 *
 * 【5】history 由 requestRunner 统一写入，视图不再 dispatch。
 *   如果这里再写一次，会出现两条记录；如果只写这里，那么“集合详情里直接发送”就没有历史。
 *   把“发送并记账”收敛到 runner，是 mixin 存在的主要理由之一。
 *
 * 【6】beforeRouteLeave 的职责是“确认”，不是“阻止用户永远离开”。
 *   有未保存修改时先问；用户点取消才 next(false)。确认框本身是浏览器能力，不引入 UI 库。
 *   注意：这个守卫只在“离开本路由”时触发，刷新/关标签页不会触发，所以不能依赖它做持久化。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * request：从 getter requestById 取当前请求；undefined 时模板显示 EmptyState。
 * collection：取所属集合；用于解析相对 URL 的 baseUrl，也用于“返回集合”的标题。
 * resolvedUrl：把环境变量替换后的 baseUrl 与草稿 url 拼成最终地址，预览给用户看。
 *   resolveUrl 对绝对 URL 直接返回，所以用户写完整地址时环境变量不会误伤。
 * dirty：草稿与快照不一致即 true；保存成功后 loadDraft() 会重置快照，dirty 自动变 false。
 * responseResult：lastResult；取消/超时/网络错误都封装成 SendResult，模板不需要区分异常。
 * requestId：从路由参数取，供“重放历史”时定位请求。
 *
 * ── methods 的边界 ──────────────────────────────────────────────
 * loadDraft()：先 cloneRows 再赋值。若直接 this.draft.params = request.params，
 *   输入框编辑会改到 store 里的数组；cloneRows 是逐行浅拷贝，行内字段都是原始值，够用。
 * send()：先 saveDraftToStore()？不，发送不自动保存——用户可能只想试一下。
 *   如果自动保存，dirty 语义就失效了，还可能在用户不知情时改掉已保存配置。
 * cancel()：调用 runner.cancelRequest()，AbortController.abort() 会 reject fetch，
 *   runner 捕获后返回 { ok:false, status:0, error:'请求已取消' }，不会向控制台抛未处理异常。
 * save()：validate 后 dispatch，成功提示并 loadDraft()；失败保留草稿，用户不用重填。
 * resetDraft()：只重置表单，不写 store；适合“改乱了想回到已保存状态”。
 * pasteCurl()：辅助功能；解析失败只 toast，不抛异常，避免一个解析器 bug 让整页崩溃。
 *
 * ── 常见坑（都是实际会遇到的）───────────────────────────────────
 * 1. 给 input 绑 v-model="request.url"：getter 返回的对象被直接改，Vuex strict 会报错；
 *    即便没开 strict，也会出现“没保存却生效”的诡异状态。
 * 2. 把 lastResult 写成 data 的深层对象再整体替换：Vue 2 的响应式能追踪替换，
 *    但如果直接改 lastResult.body 的某个字段，模板不会更新——替换整个对象最稳。
 * 3. beforeRouteLeave 里用 async/await 后再 next()：导航可能已经结束，next 报错；
 *    这里用回调式 confirm，同步决定，避免时序问题。
 * 4. 重放历史时传 params：历史保存的是最终 URL；再叠加当前 params 会重复拼接，
 *    所以 replayHistory 明确传 params: []。
 *
 * ── 与 Vue 3 参考版的对照 ───────────────────────────────────────
 * Vue 3 用 setup + ref/reactive 管理草稿，watch(() => route.params.requestId) 监听；
 * Vue 2 没有 setup，就用 data + watch 字符串路径，效果一致。
 * Vue 3 的 onBeforeRouteLeave 是组合式函数；Vue 2 用组件选项 beforeRouteLeave，
 * 两者都注册在路由守卫链上，执行时机相同（组件内守卫先于全局 beforeEach？不，全局 beforeEach 先，
 * 组件内 beforeRouteLeave 在离开时触发，早于全局 afterEach）。
 * Vue 3 的 defineProps/defineEmits 不适用于本文件；这里的 props 来自路由 params，不是组件入参。
 */
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
const BODY_TYPES = [
  { value: 'json', label: 'JSON', hint: 'text/plain 或 application/json 都按原文发送；未写 Content-Type 时自动补 application/json。' },
  { value: 'text', label: 'Text', hint: '纯文本，不自动补 Content-Type。' },
  { value: 'none', label: 'None', hint: '不发送请求体，适合 GET/DELETE。' }
]

function cloneRows(rows) {
  // 逐行浅拷贝：行内字段都是原始值，浅拷贝已足够；避免草稿与 store 共享同一行对象。
  return (rows || []).map((row) => ({ ...row }))
}

export default {
  name: 'RequestDetailView',

  components: { AppPanel, AppButton, AppInput, KeyValueEditor, ResponsePanel, EmptyState },

  // 两个 mixin 都提供 methods；同名方法后者覆盖前者，这里没有重名。
  mixins: [requestRunner, toastMixin],

  // 草稿是响应式数据，全部放进 data()：Vue 2 没有 ref/reactive，模板里直接 this.draft.xxx。
  // 刻意“复制”一份草稿而不是直接引用 store 对象，保存前的修改才能整体丢弃/还原。
  data() {
    return {
      methods: METHODS,
      bodyTypes: BODY_TYPES,
      draft: {
        name: '',
        method: 'GET',
        url: '',
        bodyType: 'json',
        body: '',
        headers: [],
        params: []
      },
      errors: {},
      // 保存时的快照，用于 dirty 比较；字符串比较比逐字段比较简单，也不会被对象引用影响。
      savedSnapshot: ''
    }
  },

  // TODO [阶段 4 · 请求编辑与表单] @todo VUE3-4.1.1
  // 目标：用 watch 选项监听路由参数 requestId，在组件被复用时重新载入草稿
  // 输入：this.$route.params.requestId 变化（同一路由记录、只换参数，created 不会重跑）
  // 输出：watch 回调里调用 this.loadDraft()；切换请求后表单内容随之更新
  // 验收：从请求 A 进入请求 B，标题/方法/URL 变成 B 的；beforeDestroy 后 watcher 自动停止（无需手动）
  // 提示：Vue 3 的 watch(source, cb)；Vue 2 在 watch 选项里写同名 key，回调收到 (newValue, oldValue)
  // 占位：watcher 已移除，组件复用时表单停留在上一个请求的草稿。
  watch: {
    // @card VUE3-4.1.6 Vue 2 对应写法是字符串路径 watch：Vue 3 监听对象属性要写成 getter 源
    // `() => obj.a`，或 watch(reactiveObj, cb, { deep: true })；Vue 2 用点号路径
    // '$route.params.requestId' 精确监听嵌套字段，只有该字段变化才触发，比 deep 遍历整个 $route 更省。
    // 注意：路径字符串只在字段存在时有效；对象整体被替换（$route 就是）时 watcher 仍然工作。
    // 删掉上面的 watch 之前，这里是 `'$route.params.requestId'() { this.loadDraft() }`。
  },

  computed: {
    ...mapGetters(['activeEnvironment', 'activeEnvironmentName']),
    ...mapGetters('history', ['newestFirst']),
    ...mapGetters('settings', ['timeoutMs', 'historyLimit']),

    collection() {
      return this.$store.getters['collections/byId'](this.$route.params.collectionId)
    },

    request() {
      return this.$store.getters['collections/requestById'](
        this.$route.params.collectionId,
        this.$route.params.requestId
      )
    },

    requestHistory() {
      return this.newestFirst
        .filter((entry) => entry.requestId === this.$route.params.requestId)
        .slice(0, 4)
    },

    resolvedBaseUrl() {
      if (!this.collection) return ''
      try {
        return resolveUrl('', { baseUrl: this.collection.baseUrl }, this.activeEnvironment)
      } catch (error) {
        return '（baseUrl 无法解析）'
      }
    },

    currentBodyTypeHint() {
      const option = BODY_TYPES.find((item) => item.value === this.draft.bodyType)
      return option ? option.hint : ''
    },

    bodyEnabled() {
      return this.draft.method !== 'GET' && this.draft.method !== 'HEAD' && this.draft.bodyType !== 'none'
    },

    draftSnapshot() {
      return this.snapshotOf(this.draft)
    },

    dirty() {
      return Boolean(this.savedSnapshot) && this.draftSnapshot !== this.savedSnapshot
    }
  },

  created() {
    this.loadDraft()
  },

  // 组件内守卫替代 beforeRouteUpdate：同一个路由换参数时组件被复用，离开/进入守卫不会触发，
  // 所以路由参数变化由上面的 watcher 负责重新载入草稿；这里只处理“真正离开页面”时的未保存拦截。
  beforeRouteEnter(to, from, next) {
    // Vue 2 的守卫里 this 是 undefined（组件还没创建），必须用 next(vm => ...) 拿到实例。
    next((vm) => {
      if (from.name === 'request-detail') {
        vm.notify('已切换到另一个请求，草稿已重新载入', 'info')
      }
    })
  },

  // TODO [阶段 4 · 请求编辑与表单] @todo VUE3-7.4.4
  // 目标：实现组件内路由守卫 beforeRouteLeave：有未保存草稿时先确认，取消则停在当前页
  // 输入：to/from/next；this.dirty（草稿与快照比较）
  // 输出：无修改直接 next()；有修改且用户取消时 next(false)；确认离开时发一条 warning toast 再 next()
  // 验收：改了 URL 不保存点“返回集合”，弹出确认框；点取消地址栏还是 /requests/...，草稿仍在；点确定才跳走
  // 提示：组件内守卫与全局 beforeEach 顺序不同，它只在离开本路由时触发；用回调式 next，别 async/await 后再 next
  // 占位：直接放行，未保存的草稿会静默丢失。
  beforeRouteLeave(to, from, next) {
    void to
    void from
    next()
  },

  methods: {
    snapshotOf(value) {
      // 只比较会影响发送结果的字段；键顺序固定，避免 JSON.stringify 因键序不同误判 dirty。
      return JSON.stringify({
        name: value.name,
        method: value.method,
        url: value.url,
        bodyType: value.bodyType,
        body: value.body,
        headers: (value.headers || []).map((row) => [row.key, row.value, row.enabled]),
        params: (value.params || []).map((row) => [row.key, row.value, row.enabled])
      })
    },

    loadDraft() {
      const request = this.request
      if (!request) {
        this.savedSnapshot = ''
        return
      }
      this.draft = {
        name: request.name,
        method: request.method,
        url: request.url,
        bodyType: request.bodyType === 'none' || request.bodyType === 'text' ? request.bodyType : 'json',
        body: request.body || '',
        headers: cloneRows(request.headers),
        params: cloneRows(request.params)
      }
      this.errors = {}
      // 快照在复制完成后生成：它代表“store 里已经保存的版本”，之后的差异就是 dirty。
      this.savedSnapshot = this.snapshotOf(this.draft)
    },

    validate() {
      const errors = {}
      if (!this.draft.name.trim()) errors.name = '请求名称不能为空'
      if (!this.draft.url.trim()) errors.url = '请求路径不能为空'
      this.errors = errors
      return Object.keys(errors).length === 0
    },

    buildPayload() {
      return {
        collectionId: this.collection.id,
        requestId: this.request.id,
        requestName: this.draft.name,
        method: this.draft.method,
        url: this.draft.url,
        // 注意 mixin 使用的键名是 collectionBaseUrl；写成 baseUrl 不会报错，但会静默地不拼接前缀。
        collectionBaseUrl: this.collection.baseUrl,
        params: this.draft.params,
        headers: this.draft.headers,
        body: this.draft.body,
        bodyType: this.draft.bodyType
      }
    },

    async send() {
      if (!this.request || this.isSending) return
      if (!this.validate()) {
        this.notifyError('请先填写请求名称与路径')
        return
      }
      const result = await this.sendRequest(this.buildPayload())
      if (!result) return
      if (result.ok) {
        this.notifySuccess(`HTTP ${result.status} · ${result.durationMs} ms`)
      } else {
        this.notifyError(result.error || `HTTP ${result.status} ${result.statusText}`)
      }
    },

    async saveDraft() {
      if (!this.request) return
      if (!this.validate()) {
        this.notifyError('请先修正表单错误')
        return
      }
      await this.$store.dispatch('collections/saveRequest', {
        collectionId: this.collection.id,
        requestId: this.request.id,
        patch: {
          name: this.draft.name.trim(),
          method: this.draft.method,
          url: this.draft.url.trim(),
          bodyType: this.draft.bodyType,
          body: this.draft.body,
          headers: cloneRows(this.draft.headers),
          params: cloneRows(this.draft.params)
        }
      })
      // 保存成功后重新生成快照，dirty 立即变回 false。
      this.savedSnapshot = this.snapshotOf(this.draft)
      this.notifySuccess('请求已保存')
    },

    resetDraft() {
      this.loadDraft()
      this.notify('已还原为上次保存的版本', 'info')
    },

    replay(entry) {
      // 历史里已保存最终 URL 与当时的参数快照；重放不读取当前草稿，避免“改了配置导致重放内容变化”。
      this.replayHistory(entry)
      this.notify('已重放历史记录', 'info')
    },

    backToCollection() {
      this.$router.push({ name: 'collection-detail', params: { collectionId: this.$route.params.collectionId } })
    }

    /*
     * ── 模板结构说明（对照 <template> 从上到下）────────────────────
     *
     * [页头] 面包屑：集合名 → 请求名；右侧“返回集合”。
     *   面包屑用 router-link，不是纯文本：用户可能想跳回集合再选另一个请求。
     *   集合被删除时 collection 为 undefined，面包屑只显示请求名，不显示死链接。
     *
     * [请求行] 方法下拉 + URL 输入 + 发送/取消 + 保存/重置。
     *   方法下拉的选项来自 METHODS 常量，与 RequestMethodBadge 的白名单保持一致；
     *   如果两处各写一份，新增方法时容易漏改（徽章会渲染成灰色）。
     *   URL 输入右侧显示 resolvedUrl 预览：用户能立即看到环境变量替换后的地址，
     *   不必点发送才发现“变量没生效”。
     *   发送按钮在 sending 时禁用并显示“发送中”，取消按钮只在发送中出现；
     *   两个按钮不要同时可点，否则用户会在 abort 与再次 send 之间制造竞态。
     *
     * [Tabs] 参数 / 请求头 / 请求体。
     *   Tabs 是本地 UI 状态（activeTab），不进 URL；刷新后回到默认“参数”页。
     *   如果希望分享链接定位到某个 Tab，可以把 tab 放 query；教学项目保持简单。
     *   切 Tab 不销毁表单：v-show 而不是 v-if，避免输入框失焦/滚动位置丢失。
     *   代价是三个面板都参与渲染；字段数量少，成本可接受。
     *
     * [参数/请求头] KeyValueEditor。
     *   两处都用 rows/change 自定义 v-model；父组件只拿新数组，不关心里面怎么增删行。
     *   空行会被 runner 过滤（key 为空），所以用户可以先加一行再慢慢填。
     *
     * [请求体] textarea + bodyType 选择。
     *   bodyType=none 时 textarea 仍显示（保留内容），但发送时不带 body；
     *   这样用户从 none 切回 json 不会丢已写的内容。
     *   JSON 不在这里校验：调试台允许发送非法 JSON，让服务端返回 400 也是学习点。
     *
     * [响应区] ResponsePanel。
     *   v-if="lastResult" 控制显示；没有结果时显示提示“点发送查看响应”。
     *   @retry 重新调用 send()，复用同一份草稿；retry 不会写两份历史吗？会写——
     *   每次重试都是一次真实请求，历史记录多次是正确语义。
     *
     * ── 发送链路的时序（按真实执行顺序）────────────────────────────
     * 1. click 发送 → send() 校验 URL 非空；
     * 2. this.sendRequest(payload) 进入 mixin；
     * 3. mixin 设 sendingId、activeController，开始计时；
     * 4. 拼 URL/headers/body，fetch；
     * 5. 成功/失败都构造 SendResult，写入 history；
     * 6. mixin 返回 result，视图赋给 lastResult；
     * 7. ResponsePanel 的 watch 触发，格式化 body；
     * 8. 若组件已销毁，mixin 的 beforeDestroy 已 abort，fetch 不会回来更新状态。
     *
     * ── 表单校验的取舍 ────────────────────────────────────────────
     * 只校验“URL 不能为空”和“方法合法”。为什么不校验 URL 格式？
     * 调试台允许相对路径、变量占位、甚至故意写错协议来观察错误；
     * 过早拦截会挡住教学场景。真正的错误由 fetch 返回，响应面板展示。
     *
     * ── 可访问性细节 ──────────────────────────────────────────────
     * - 每个输入都有 label（AppInput 生成 id 并关联 for）。
     * - 发送按钮是 <button type="button">，避免在 form 里意外提交。
     * - 状态提示用 role="status" 的 toast，屏幕阅读器能播报。
     * - Tabs 用 button + aria-selected；键盘 Tab 可切换，但未实现左右方向键，
     *   这是已知的可访问性缺口，文档里注明而不是假装完整。
     *
     * ── 性能与边界 ────────────────────────────────────────────────
     * - 响应 body 可能很大（httpbin 的 /bytes），ResponsePanel 只在展开时格式化；
     * - 历史写入是同步的，50 条上限让 localStorage 不会无限增长；
     * - 发送中切换 Tab 不会取消请求，取消只能点“取消”；
     * - 发送中离开页面会触发 beforeRouteLeave 的未保存确认，但请求仍会完成并写历史
     *   （历史属于全局，不随组件销毁而取消；这是有意的：用户可能想看结果）。
     *
     * ── 可以继续做的练习 ──────────────────────────────────────────
     * 1. 把 activeTab 写进 query，刷新后保持；
     * 2. 给 URL 输入加“从 cURL 粘贴”的解析；
     * 3. 响应面板加“复制 body”“下载响应”；
     * 4. 把 timeoutMs 做成请求级覆盖（当前是全局设置）；
     * 5. 增加 PUT/PATCH 的 body 快捷模板。
     *
     * 这些都不改变现有数据流，是在边界上扩展；先理解 draft→runner→history 的主线，
     * 再加功能，才不会把状态拆成多份。
     */
  }
}
</script>
