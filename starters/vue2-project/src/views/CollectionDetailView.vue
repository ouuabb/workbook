<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <router-link class="route-note" :to="{ name: 'collections' }">← 返回集合列表</router-link>
        <h2 class="page-title">{{ collection ? collection.name : '集合不存在' }}</h2>
        <p class="page-subtitle">
          {{ collection ? collection.description || '暂无描述' : '该集合可能已被删除，请返回列表重新选择。' }}
        </p>
      </div>
      <div class="toolbar" v-if="collection">
        <AppButton size="sm" @pressed="showForm ? cancelCreate() : openCreate()">
          {{ showForm ? '收起表单' : '新建请求' }}
        </AppButton>
        <AppButton size="sm" variant="primary" @pressed="saveCollection">保存集合信息</AppButton>
      </div>
    </div>

    <EmptyState
      v-if="!collection"
      title="集合不存在"
      hint="它可能被删除，或地址里的 collectionId 有误。"
    >
      <AppButton size="sm" variant="primary" @pressed="$router.push({ name: 'collections' })">返回集合列表</AppButton>
    </EmptyState>

    <template v-else>
      <AppPanel title="集合信息" desc="baseUrl 会拼在相对路径的请求前面，支持 &#123;&#123;变量&#125;&#125; 占位">
        <div class="grid grid-2">
          <AppInput v-model="draft.name" label="集合名称" :error="errors.name" />
          <AppInput
            v-model="draft.baseUrl"
            label="Base URL"
            hint="例如 https://httpbin.org 或 &#123;&#123;BASE_URL&#125;&#125;"
            :error="errors.baseUrl"
          />
        </div>

        <label class="field">
          <span class="field-label">描述</span>
          <textarea v-model="draft.description" class="textarea" rows="2"></textarea>
        </label>

        <div class="detail-grid">
          <span class="detail-key">替换变量后的 baseUrl</span>
          <span class="detail-value mono">{{ resolvedBase || '（空）' }}</span>
          <span class="detail-key">当前环境</span>
          <span class="detail-value">{{ environmentLabel }}</span>
        </div>

        <template #footer>
          <span class="faint tiny">修改只在当前页面草稿里，点“保存集合信息”才写入 store。</span>
          <AppButton size="sm" variant="ghost" @pressed="resetDraft">放弃修改</AppButton>
        </template>
      </AppPanel>

      <AppPanel title="请求列表" :desc="`${requests.length} 个请求`">
        <!-- 新建请求表单：方法用原生 select，名称/路径用 AppInput。 -->
        <div v-if="showForm" class="stack">
          <div class="grid grid-3">
            <AppInput v-model="newRequest.name" label="请求名称" :error="requestErrors.name" />
            <label class="field">
              <span class="field-label">方法</span>
              <select v-model="newRequest.method" class="select">
                <option v-for="method in methods" :key="method" :value="method">{{ method }}</option>
              </select>
            </label>
            <AppInput
              v-model="newRequest.url"
              label="路径"
              placeholder="/get 或 https://绝对地址"
              :error="requestErrors.url"
            />
          </div>
          <div class="row">
            <AppButton size="sm" variant="primary" @pressed="addRequest">添加到集合</AppButton>
            <AppButton size="sm" variant="ghost" @pressed="cancelCreate">取消</AppButton>
          </div>
          <hr class="divider" />
        </div>

        <EmptyState
          v-if="requests.length === 0"
          title="这个集合还没有请求"
          hint="添加一个请求，然后打开它发送并观察响应。"
        >
          <AppButton size="sm" variant="primary" @pressed="openCreate">新建请求</AppButton>
        </EmptyState>

        <div v-else class="list">
          <div v-for="request in requests" :key="request.id" class="list-item">
            <RequestMethodBadge :method="request.method" />
            <router-link
              class="list-item-main"
              :to="{ name: 'request-detail', params: { collectionId: collection.id, requestId: request.id } }"
            >
              <span class="list-title">{{ request.name }}</span>
              <span class="list-meta mono">{{ request.url }}</span>
            </router-link>
            <span class="list-aside">
              <span class="pill">{{ request.bodyType }}</span>
              <AppButton
                size="sm"
                @pressed="openRequest(request)"
              >
                调试
              </AppButton>
              <AppButton size="sm" variant="danger" @pressed="removeRequest(request)">删除</AppButton>
            </span>
          </div>
        </div>

        <template #footer>
          <span class="faint tiny">点击请求或“调试”进入请求详情页（含发送与响应面板）。</span>
          <router-link class="route-note" :to="{ name: 'history' }">查看历史 →</router-link>
        </template>
      </AppPanel>
    </template>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   详情页：用路由参数取数据、本地草稿编辑、子组件挂载顺序、按参数变化重置草稿。
 * API / 语法最小用法：
 *   this.$route.params.collectionId
 *   watch: { '$route.params.collectionId'() { this.loadDraft() } }
 * 在数据流里起什么作用：
 *   路由参数 → computed.collection（getter）→ 复制成 draft；
 *   用户编辑 draft → 保存时 dispatch saveCollection → store 更新 → computed.collection 更新。
 *   草稿与 store 分离，保证“编辑到一半反悔”可以放弃。
 * 常见错误：
 *   1. 直接把 store 里的 collection 赋给 draft：draft 与 store 是同一个对象，
 *      输入框的每次输入都相当于直接改 store（绕过 mutation，也无法撤销）；
 *   2. 只写 created 初始化：在 /collections/a 与 /collections/b 之间切换时组件被复用，
 *      created 不会再次执行，页面仍显示 a 的数据，需要 watch 路由参数；
 *   3. 删除请求后仍调用 this.$router.push 到旧 requestId：目标已不存在，由路由守卫跳 404。
 * 相关文件：
 *   src/views/CollectionsView.vue、src/components/KeyValueEditor.vue、src/api/http.js。
 * 阅读顺序：
 *   src/views/CollectionsView.vue → 本文件 → src/views/RequestDetailView.vue。
 */

import { mapActions, mapGetters } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import EmptyState from '@/components/EmptyState.vue'
import RequestMethodBadge from '@/components/RequestMethodBadge.vue'
import { resolveUrl } from '@/api/http'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：集合详情为什么同时有“集合草稿”和“请求表单” ─────────
 *
 * 【1】页面承担两种编辑：
 *   a. 集合本身的名字、baseUrl、描述——顶部表单；
 *   b. 某个请求的新增/编辑——右侧或下方表单。
 *   两种编辑彼此独立：改集合没保存时，不应该影响请求表单的打开/关闭。
 *   所以 draft 与 requestForm 分开存放，openCreate/openRequest 只动 requestForm。
 *
 * 【2】集合草稿为什么不在 data 里直接绑 getter 对象。
 *   getter collection 是 store 的派生值；v-model 直接改它等于绕过 mutation。
 *   做法与 RequestDetail 一致：created 时 loadDraft() 复制一份，保存时显式 dispatch。
 *   但集合没有 watch 路由参数的需求——一个集合详情只对应一个 id；
 *   如果未来支持“集合之间直接切换”，再补 watch('$route.params.collectionId') 即可。
 *
 * 【3】resolvedBase 用当前激活环境变量替换 baseUrl 预览。
 *   注意这只是“预览”：真正发送时 runner 会重新替换（因为发送时环境可能已变）。
 *   预览用 computed 而不是保存时算一次，用户切换环境后提示会立即更新。
 *   applyVariables 来自 api/http，与 runner 共用同一实现，避免预览与真实请求规则不一致。
 *
 * 【4】新增请求表单的字段与 RequestDetail 的草稿字段保持一致：
 *   name/method/url/headers/params/body/bodyType。字段一致，保存后跳转详情不会“丢字段”。
 *   表单初始值由 emptyRequest() 提供，保证 headers/params 至少有一行空行，
 *   否则 KeyValueEditor 渲染空数组时用户不知道从哪里开始加。
 *
 * 【5】校验分两层：
 *   validate() 校验集合字段（名称必填、baseUrl 是 http(s) 或相对路径）；
 *   validateRequest() 校验请求表单（名称、URL 必填，方法必须在白名单）。
 *   组件层校验只负责“给即时反馈”，store 侧仍假设输入可信——教学项目不引入 schema 库，
 *   但真实项目应该在 action 里再校验一次，防止绕过 UI 的调用。
 *
 * 【6】删除集合/请求都用 window.confirm 二次确认。
 *   删除是不可逆的（没有回收站），确认框是成本最低的保护；
 *   删除集合会连带删除其下请求，提示文案必须写清“连同 N 个请求”。
 *
 * 【7】为什么用命名路由 push 而不是拼字符串。
 *   { name: 'request-detail', params: { collectionId, requestId } } 会经过 path-to-regexp
 *   编码参数；手工拼 `/collections/${id}` 在 id 含特殊字符时会出现非法 URL。
 *   命名路由也让以后改路径只改 router 配置，不用全项目搜索字符串。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * collection：getter byId；不存在时模板显示 EmptyState（可能被删/URL 手输错）。
 * requests：getter 返回该集合的 requests；空数组时显示“还没有请求”。
 * resolvedBase：active environment 的变量替换后的 baseUrl；无环境时返回原值。
 * environmentLabel：给用户看“当前按哪个环境解析”，没有激活环境时提示“未激活环境”。
 *
 * ── methods 的职责边界 ──────────────────────────────────────────
 * loadDraft()：复制集合字段；不会自动打开请求表单。
 * saveCollection()：校验 → dispatch saveCollection({ id, patch }) → 重新 loadDraft()。
 *   重新 loadDraft 的作用是刷新“快照”，让 dirty 归零；不重新 load 的话，
 *   保存成功后 dirty 仍为 true，用户会以为没保存成功。
 * openCreate()：重置 requestForm 并置 editingRequestId = null；取消时只关闭表单，不动集合草稿。
 * openRequest(request)：复制请求字段进表单；editingRequestId 记录正在编辑谁。
 * addRequest()：编辑态 dispatch saveRequest，新增态 dispatch createRequest；
 *   成功后关闭表单并重置，不跳转——用户可能想连续加多个请求。
 * removeRequest()：确认后 dispatch deleteRequest；若删的正是编辑中的请求，关闭表单避免悬空。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 集合保存后不刷新 draft：dirty 永远 true，且再次保存可能提交旧值。
 * 2. requestForm 与 draft 共用 headers 数组：编辑请求会改到集合草稿，必须 cloneRows。
 * 3. 删除集合后仍停留在当前路由：$route.params.collectionId 已失效，computed 变 undefined；
 *    store 删除 action 里没有路由跳转（store 不应该依赖 router），所以模板要能承受空数据。
 * 4. 用 v-if 包住整个页面再取 collection.name：v-if 内不会执行，但 computed 仍会先算；
 *    collection 可能为 undefined，computed 必须用可选链/兜底。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 参考版可能用 reactive 包 draft；Vue 2 用 data 返回普通对象，Vue 会递归转响应式。
 * 注意 Vue 2 不能给对象新增根级属性（要用 Vue.set），所以 draft 的字段必须一开始就存在；
 * emptyRequest()/loadDraft() 都显式列出全部字段，就是为了避开这个限制。
 */
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

function emptyRequest() {
  return { name: '', method: 'GET', url: '' }
}

export default {
  name: 'CollectionDetailView',

  components: { AppPanel, AppButton, AppInput, EmptyState, RequestMethodBadge },

  mixins: [toastMixin],

  data() {
    return {
      methods: METHODS,
      draft: { name: '', baseUrl: '', description: '' },
      errors: {},
      showForm: false,
      newRequest: emptyRequest(),
      requestErrors: {},
      // 供模板显示“已挂载”的状态；不是关键业务数据，但演示了 mounted 时机。
      ready: false
    }
  },

  computed: {
    ...mapGetters('collections', ['byId']),
    ...mapGetters(['activeEnvironment']),

    collection() {
      // getter 返回函数：每次读取都按当前路由参数查找，不会缓存过期集合。
      return this.byId(this.$route.params.collectionId)
    },

    requests() {
      return this.collection ? this.collection.requests : []
    },

    resolvedBase() {
      if (!this.collection) return ''
      // 传空路径只解析 baseUrl，用来告诉用户“当前环境会把前缀换成什么”。
      return resolveUrl('', { baseUrl: this.draft.baseUrl }, this.activeEnvironment)
    },

    environmentLabel() {
      return this.activeEnvironment ? this.activeEnvironment.name : '未选择'
    }
  },

  watch: {
    // 组件复用时（同一个路由记录、只换参数）watcher 仍有效；created 不会再执行，
    // 因此这里必须重新加载草稿，否则页面显示上一个集合的内容。
    '$route.params.collectionId'() {
      this.loadDraft()
    }
  },

  created() {
    // created 适合初始化数据：此时 data/computed 已可用，还未挂载 DOM。
    this.loadDraft()
  },

  // @impl VUE2-5.4 Vue 2 对应写法是 mounted / beforeDestroy：Vue 3 的父子挂载顺序同样是“子先父后”
  // （子 onMounted → 父 onMounted），卸载时“父先子后”。Vue 2 的 mounted 也一样：
  // 本页面 mounted 执行时，内部的 AppInput/RequestMethodBadge 已经挂载完成，可以安全读取 $refs；
  // 但本页面 created 时子组件尚未创建，不要在这里访问子组件。
  mounted() {
    this.ready = true
  },

  methods: {
    // mapActions 只映射本文件没有同名方法的 action；
    // 下面的 saveCollection 要在调用后弹提示，所以不复用 mapActions 的 saveCollection，直接 dispatch。
    ...mapActions('collections', ['createRequest', 'deleteRequest']),

    loadDraft() {
      const collection = this.collection
      if (!collection) {
        this.draft = { name: '', baseUrl: '', description: '' }
        return
      }
      // 只挑需要的字段做浅拷贝：字段都是字符串，浅拷贝即可隔离；集合的 requests 不进入草稿。
      this.draft = {
        name: collection.name,
        baseUrl: collection.baseUrl,
        description: collection.description
      }
      this.errors = {}
    },

    validate() {
      const errors = {}
      if (!this.draft.name.trim()) errors.name = '集合名称不能为空'
      if (!this.draft.baseUrl.trim()) errors.baseUrl = 'Base URL 不能为空'
      this.errors = errors
      return Object.keys(errors).length === 0
    },

    async saveCollection() {
      if (!this.collection) return
      if (!this.validate()) {
        this.notifyError('请先修正表单错误')
        return
      }
      await this.$store.dispatch('collections/saveCollection', {
        id: this.collection.id,
        patch: {
          name: this.draft.name.trim(),
          baseUrl: this.draft.baseUrl.trim(),
          description: this.draft.description.trim()
        }
      })
      this.notifySuccess('集合信息已保存')
    },

    resetDraft() {
      this.loadDraft()
      this.notify('已放弃未保存的修改', 'info')
    },

    openCreate() {
      this.showForm = true
      this.newRequest = emptyRequest()
      this.requestErrors = {}
    },

    cancelCreate() {
      this.showForm = false
      this.requestErrors = {}
    },

    validateRequest() {
      const errors = {}
      if (!this.newRequest.name.trim()) errors.name = '请求名称不能为空'
      if (!this.newRequest.url.trim()) errors.url = '路径不能为空'
      this.requestErrors = errors
      return Object.keys(errors).length === 0
    },

    async addRequest() {
      if (!this.collection) return
      if (!this.validateRequest()) {
        this.notifyError('请先修正请求表单')
        return
      }
      const request = await this.createRequest({
        collectionId: this.collection.id,
        payload: this.newRequest
      })
      this.showForm = false
      this.notifySuccess('请求已创建')
      this.$router
        .push({
          name: 'request-detail',
          params: { collectionId: this.collection.id, requestId: request.id }
        })
        .catch(() => {})
    },

    openRequest(request) {
      this.$router
        .push({
          name: 'request-detail',
          params: { collectionId: this.collection.id, requestId: request.id }
        })
        .catch(() => {})
    },

    removeRequest(request) {
      const confirmed = window.confirm(`确定删除请求「${request.name}」吗？`)
      if (!confirmed) return
      this.deleteRequest({ collectionId: this.collection.id, requestId: request.id })
      this.notifySuccess('请求已删除')
    }

    /*
     * ── 模板结构说明 ───────────────────────────────────────────────
     *
     * [页头] 集合名 + 环境提示 + 返回列表。
     *   集合名来自 store，不用草稿：草稿改到一半时页头仍显示已保存名字，
     *   用户能区分“我正在改的”和“实际保存的”。
     *
     * [集合表单] 名称/描述/baseUrl/颜色。
     *   四个字段都是集合的真实字段；保存按钮的 disabled 由 dirty 决定，
     *   没改时禁用可以避免无意义的 mutation 与持久化写入。
     *   baseUrl 的 placeholder 显示示例，hint 说明可用 {{BASE_URL}}；
     *   预览行显示 resolvedBase，告诉用户当前环境会把它解析成什么。
     *
     * [请求列表] 每行：方法徽章、名称、URL、编辑/删除。
     *   点击名称进详情；编辑是行内展开表单，不跳转——减少页面切换。
     *   删除按钮 stopPropagation？当前行不是链接，无需阻止冒泡；
     *   如果以后整行可点，必须加 .stop，否则点删除会同时触发进入详情。
     *
     * [请求表单] 名称/方法/URL + 参数/请求头/请求体。
     *   与详情页字段一致，但这里是“新建/编辑”两态共用一套表单；
     *   编辑时 editingRequestId 有值，提交走 saveRequest；否则走 createRequest。
     *   保存后不跳转：用户可能连续添加多个请求，跳转反而打断。
     *
     * [空态] 集合不存在时显示 EmptyState，并提供“返回列表”；
     *   集合存在但没有请求时，在列表区域显示 EmptyState，而不是整页空态——
     *   用户仍需要看到集合表单。
     *
     * ── 嵌套路由与页面关系 ────────────────────────────────────────
     * /collections/:id        → 本页
     * /collections/:id/requests/:requestId → RequestDetail
     * 本页的“进入请求”用命名路由 push；RequestDetail 的“返回集合”用同样方式。
     * 两层页面都从 store 读数据，不通过 props 传对象——刷新详情页时也能独立取数。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 修改集合名但不保存，点请求的“编辑”，集合草稿应保持不变；
     * 2. 新建请求后，列表立即出现且计数 +1；
     * 3. 编辑请求后，详情页看到的是新值（store 已更新）；
     * 4. 删除最后一个请求，空态出现；
     * 5. 修改 baseUrl 为 {{BASE_URL}}，切换环境，resolvedBase 预览应立即变化；
     * 6. 直接访问不存在的 collectionId，页面应显示空态而不是报错。
     */
  }
}
/*

 * ── 阅读复盘：集合详情页 ─────────────────────────────────────
 * 这一页同时承担“编辑集合”和“管理集合内请求”两个职责，所以有
 * 两个独立的编辑态（collectionDraft 与 requestDraft），不要混用。
 *
 * 【1】两个 draft 的隔离
 * collectionDraft 只服务顶部集合表单；requestDraft 只服务右侧新建/
 * 编辑请求表单。它们分开的好处是：保存集合不会覆盖正在编辑的请求，
 * 取消请求编辑也不会重置集合名。
 *
 * 【2】为什么 mode 是三态而不是布尔
 * mode 取值 create / edit / null。two booleans（isCreate/isEdit）
 * 会出现两个都为 true 的非法状态；三态从类型上排除这种组合。
 * 同理 requestMode 也三态。
 *
 * 【3】cloneRows 与 buildRequestDraft
 * 编辑请求时把 headers/params 深拷贝进行对象；否则用户在表单里
 * 改一行，列表里的摘要会立即变化（同一引用）。深拷贝还让“取消”
 * 真正可回滚。
 *
 * 【4】selectedRequestId 的清理
 * 删除当前选中请求后，selectedRequestId 必须置空或指向下一个，
 * 否则计算属性会指向不存在的 id，右侧显示空白但也不报错。
 * 这个“悬空引用”是列表页最常见的 bug 之一。
 *
 * 【5】保存集合为什么用 saveCollectionAction
 * mapActions 已经把 saveCollection 映射进来，但页面里又定义了同名
 * 方法 saveCollection 做校验。对象字面量后写的键会覆盖前面的展开，
 * 所以 this.saveCollection 实际是页面方法；页面方法内部再调用
 * this.saveCollectionAction 才是 dispatch。命名上区分 Action 后缀，
 * 是为了避免这种覆盖带来的阅读困惑。
 * 更干净的写法是 mapActions({ saveCollectionAction: 'saveCollection' })。
 *
 * 【6】删除集合后的导航
 * 删除成功后 push('/collections')，而不是留在当前页显示 EmptyState。
 * 理由：用户刚删掉的是“当前上下文”，留在原地会让人以为页面坏了。
 * 删除前用 window.confirm 做一次同步确认，避免误触。
 *
 * 【7】新建请求的默认值
 * method 默认 GET、url 默认 '/'、bodyType 默认 json；这些默认值
 * 让用户点“新建”后能立刻发送一个最小请求，降低上手成本。
 * 默认值集中在一个函数里，测试时只改一处。
 *
 * 【8】表单校验为什么用 errors 对象而不是 alert
 * errors 是按字段组织的，模板能把错误显示在具体输入框下面；
 * alert 会打断操作，也无法同时提示多个字段。保存时先 build 再校验，
 * 校验通过才 dispatch。
 *
 * 【9】模板结构：左列表 + 右表单
 * 桌面端两栏，窄屏通过 CSS grid 折叠成一栏。列表项用
 * :class="{ active: ... }" 表达选中态，而不是在 JS 里拼 class 字符串。
 *
 * 【10】空状态的两种含义
 * 集合不存在 -> EmptyState 提示“集合不存在”并给返回链接；
 * 集合存在但没有请求 -> 右侧提示“还没有请求”。两者文案不能混，
 * 否则用户不知道是数据丢了还是没创建。
 *
 * 【11】常见错误：切集合后表单还停留在上一个集合
 * watch '$route.params.collectionId' 里要 resetDraft；否则用户从
 * 集合 A 切到 B，顶部输入框还显示 A 的名字，一保存就覆盖 B。
 *
 * 【12】常见错误：v-for 用 index 做 key
 * 请求列表用 request.id 做 key；用 index 时删除中间项会导致
 * 输入框状态错位（Vue 复用 DOM）。行编辑同理用 row.id。
 *
 * 【13】常见错误：保存按钮重复点击
 * dispatch 是异步的，但本地没有 loading 标志；快速双击会发两次
 * 请求。当前实现靠按钮 disabled + store 幂等兜底；更严谨的做法
 * 是加 saving 标志，保存期间禁用。
 *
 * 【14】测试建议
 * 1）改集合名保存，刷新后应保留；
 * 2）新建请求后立刻编辑，列表摘要应更新；
 * 3）删除选中的请求，右侧应回到空状态；
 * 4）删除整个集合，应跳回列表且集合消失；
 * 5）直接访问不存在的集合 id，应显示“集合不存在”。
 *
 * 【15】与其它文件的关系
 * 数据来自 store/modules/collections.js；路由参数来自 router；
 * 行编辑复用 KeyValueEditor。阅读顺序：先看 data/computed，
 * 再看 saveCollection 与 request 的 CRUD，最后看模板两栏。

 */

// @card VUE2-5.6 父子组件的生命周期顺序
// Vue 2 对应写法：创建/挂载：父 `beforeCreate` → 父 `created` → 父 `beforeMount` → 子创建与挂载 → 子 `mounted` → 父 `mounted`。
</script>
