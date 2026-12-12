<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">集合</h2>
        <p class="page-subtitle">集合是一组请求的公共前缀与分类；每个请求都有独立的参数与请求头。</p>
      </div>
      <div class="toolbar">
        <AppButton size="sm" variant="primary" @pressed="openCreate">新建集合</AppButton>
      </div>
    </div>

    <!-- 表单面板：新建与编辑共用一个表单，用 editingId 区分模式。 -->
    <AppPanel v-if="showForm" :title="editingId ? '编辑集合' : '新建集合'" tone="accent">
      <div class="grid grid-2">
        <AppInput v-model="form.name" label="集合名称" placeholder="例如：用户服务" :error="errors.name" />
        <AppInput v-model="form.baseUrl" label="Base URL" placeholder="https://api.example.com" :error="errors.baseUrl" />
      </div>

      <label class="field">
        <span class="field-label">描述</span>
        <textarea v-model="form.description" class="textarea" rows="2" placeholder="这个集合用来测什么？"></textarea>
      </label>

      <div class="field">
        <span class="field-label">识别色</span>
        <div class="row">
          <label v-for="color in palette" :key="color" class="switch">
            <input v-model="form.color" type="radio" name="collection-color" :value="color" />
            <span class="brand-mark" :style="{ background: color }" aria-hidden="true"></span>
          </label>
        </div>
      </div>

      <template #footer>
        <span class="faint tiny">Base URL 支持 {{ BASE_URL }} 这样的环境变量占位。</span>
        <div class="row">
          <AppButton size="sm" variant="ghost" @pressed="cancelForm">取消</AppButton>
          <AppButton size="sm" variant="primary" @pressed="submitForm">
            {{ editingId ? '保存修改' : '创建集合' }}
          </AppButton>
        </div>
      </template>
    </AppPanel>

    <AppPanel title="全部集合" :desc="`共 ${collections.length} 个集合`">
      <EmptyState
        v-if="collections.length === 0"
        title="还没有集合"
        hint="集合是请求的分组容器。创建一个集合，再往里添加请求。"
      >
        <AppButton size="sm" variant="primary" @pressed="openCreate">新建集合</AppButton>
      </EmptyState>

      <div v-else class="grid grid-2">
        <router-link
          v-for="collection in collections"
          :key="collection.id"
          class="list-item"
          :to="{ name: 'collection-detail', params: { collectionId: collection.id } }"
        >
          <span
            class="brand-mark"
            :style="{ background: collection.color, width: '32px', height: '32px' }"
            aria-hidden="true"
          >
            {{ collection.name.slice(0, 1) }}
          </span>
          <span class="list-item-main">
            <span class="list-title">{{ collection.name }}</span>
            <span class="list-meta">{{ collection.description || '暂无描述' }}</span>
            <span class="list-meta mono">{{ collection.baseUrl || '未设置 baseUrl' }}</span>
          </span>
          <span class="list-aside">
            <span class="pill">{{ collection.requests.length }} 请求</span>
          </span>
        </router-link>
      </div>

      <!-- 列表外层的操作：编辑/删除需要阻止默认跳转，所以用普通按钮 + @click.stop。 -->
      <div v-if="collections.length" class="stack">
        <hr class="divider" />
        <div v-for="collection in collections" :key="`manage-${collection.id}`" class="row">
          <span class="list-title" style="flex: 1">{{ collection.name }}</span>
          <AppButton size="sm" variant="ghost" @pressed="openEdit(collection)">编辑</AppButton>
          <AppButton size="sm" variant="danger" @pressed="removeCollection(collection)">删除</AppButton>
        </div>
      </div>
    </AppPanel>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   列表 + 表单的 CRUD 页面：mapGetters/mapActions、表单校验、整体替换数组时的响应式边界。
 * API / 语法最小用法：
 *   ...mapGetters('collections', ['all'])
 *   await this.createCollection({ name, baseUrl, description, color })
 *   this.$store.dispatch('collections/saveCollection', { id, patch })
 * 在数据流里起什么作用：
 *   表单 data → 校验 → action 生成 id/commit mutation → getters.all 更新 → 列表重新渲染。
 *   本组件不直接改 store，也不保留 state 的引用。
 * 常见错误：
 *   1. 用 v-model 绑到 `collections[0].name`：mapGetters 是只读 computed，运行时报 “no setter”；
 *   2. 删除集合后仍停留在详情页：本页删除只从列表移除，详情页由路由守卫兜底跳 404；
 *   3. 表单校验只做必填、不 trim：只输入空格也能通过，随后 baseUrl 拼接出现空串。
 * 相关文件：
 *   src/store/modules/collections.js、src/views/CollectionDetailView.vue、src/views/DashboardView.vue。
 * 阅读顺序：
 *   src/views/DashboardView.vue → 本文件 → src/views/CollectionDetailView.vue。
 */

import { mapActions, mapGetters } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import EmptyState from '@/components/EmptyState.vue'
import { toastMixin } from '@/mixins/toastMixin'

const EMPTY_FORM = {
  name: '',
  description: '',
  baseUrl: '',
  color: '#2f6fde'
}

function createEmptyForm() {
  return { ...EMPTY_FORM }
}

/*
 * ── 逐段导读：列表页为什么把“表单”嵌在同一页 ─────────────────────
 *
 * 【1】集合数量少、字段少，用同页表单比“列表 → 新建页 → 返回”少两次导航。
 *   代价是状态多：form / editingId / showForm 三个变量要协同。
 *   本项目用 editingId 区分“新建”与“编辑”：
 *   null + showForm=true 表示新建；有 id 表示编辑。这样不需要额外的 mode 字符串，
 *   也不会出现“mode=edit 但 editingId 为空”的矛盾状态。
 *
 * 【2】form 是 EMPTY_FORM 的副本，不是常量本身。
 *   createEmptyForm() 用展开运算符返回新对象；如果直接 form: EMPTY_FORM，
 *   编辑表单会改到模块级常量，下一次“新建”会带着上次的值——这是很隐蔽的 bug。
 *
 * 【3】编辑时只复制需要的字段，不把整个集合放进 form。
 *   集合里有 requests 数组；如果 form 引用同一个 requests，保存时会连同请求一起
 *   提交给 saveCollection，虽然当前 mutation 只 patch 四个字段，但语义上不干净。
 *   显式取 name/description/baseUrl/color，读代码的人一眼能看出“这个表单能改什么”。
 *
 * 【4】校验只做“提交前”的最低门槛。
 *   name 必填、baseUrl 必须是 http(s) 或 / 开头（也允许空，表示用相对地址）。
 *   不校验 URL 的合法性到 host 级别：调试台允许用户先写一个占位地址，运行时再改。
 *   校验消息用 toast，而不是在输入框下方堆一排红字——教学项目保持模板简单。
 *
 * 【5】删除用 window.confirm，并提示“连同 N 个请求”。
 *   集合删除是级联删除，用户必须知道代价；只写“确定删除？”不足以传达影响面。
 *   confirm 同步返回，避免 await 期间用户重复点击造成多次删除；按钮也在删除后立即失效。
 *
 * 【6】保存成功后关闭表单并重新拉列表。
 *   collections 是 getter 派生值，mutation 后自动更新，理论上不需要“重新拉”；
 *   这里调用的是 load（无请求），只是把本地 editingId/showForm 重置。
 *   不要在这里再 dispatch 一次 fetch——本项目没有后端列表接口。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * collections：getter all；模板遍历它。
 * totalRequests：getter；给页头统计“共 N 个请求”，避免模板里 reduce。
 * activeEnvironmentName：顶栏同款；用于提示 baseUrl 里的变量按哪个环境解析。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 用 v-for 的 index 作为 :key：删除中间集合后，编辑状态可能错位到下一项。
 *    这里用 collection.id，稳定且可调试。
 * 2. baseUrl 末尾带 /：resolveUrl 会处理重复斜杠，但用户预览时可能看到 //；
 *    保存时 trim 并去掉末尾斜杠，减少视觉噪音。
 * 3. 新建后不重置 form：下次打开表单还留着上一个集合的内容。
 * 4. 编辑时用户点了另一行的“编辑”：直接覆盖 form 会丢未保存内容；
 *    当前实现允许覆盖（列表页表单轻量），但会在文档里提示“先保存再切换”。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 可能用 ref([]) + computed 读 store；Vue 2 用 mapGetters。
 * 表单对象在 Vue 3 常用 reactive，在 Vue 2 直接放 data()。
 * 两者都要避免“把 store 对象直接绑 v-model”，这是框架无关的原则。
 */
export default {
  name: 'CollectionsView',

  components: { AppPanel, AppButton, AppInput, EmptyState },

  mixins: [toastMixin],

  data() {
    return {
      showForm: false,
      editingId: '',
      form: createEmptyForm(),
      errors: {},
      palette: ['#2f6fde', '#1f8a57', '#b45309', '#c0392b', '#7a5af8'],
      // 模板里显示占位示例，避免在模板字符串里直接写双花括号被当成插值。
      BASE_URL: '{{BASE_URL}}'
    }
  },

  computed: {
    ...mapGetters('collections', ['all']),

    // 给模板一个明确的命名：collections 是 store 里的派生值，不是本地副本。
    collections() {
      return this.all
    }
  },

  methods: {
    ...mapActions('collections', ['createCollection', 'saveCollection', 'deleteCollection']),

    openCreate() {
      this.showForm = true
      this.editingId = ''
      this.form = createEmptyForm()
      this.errors = {}
    },

    openEdit(collection) {
      this.showForm = true
      this.editingId = collection.id
      // 浅拷贝足够：字段都是字符串；不要把整个 collection 对象放进表单，
      // 否则表单输入会直接改到 store 里的对象（绕过 mutation）。
      this.form = {
        name: collection.name,
        description: collection.description,
        baseUrl: collection.baseUrl,
        color: collection.color
      }
      this.errors = {}
    },

    cancelForm() {
      this.showForm = false
      this.editingId = ''
      this.errors = {}
    },

    validate() {
      const errors = {}
      if (!this.form.name.trim()) {
        errors.name = '集合名称不能为空'
      }
      if (!this.form.baseUrl.trim()) {
        errors.baseUrl = 'Base URL 不能为空'
      } else if (!/^(https?:\/\/|\{\{[\w.-]+\}\})/i.test(this.form.baseUrl.trim())) {
        errors.baseUrl = '请填写 http(s):// 开头的地址，或 {{变量}} 占位'
      }
      this.errors = errors
      return Object.keys(errors).length === 0
    },

    async submitForm() {
      if (!this.validate()) {
        this.notifyError('请先修正表单里的错误')
        return
      }

      const payload = {
        name: this.form.name.trim(),
        description: this.form.description.trim(),
        baseUrl: this.form.baseUrl.trim(),
        color: this.form.color
      }

      if (this.editingId) {
        await this.saveCollection({ id: this.editingId, patch: payload })
        this.notifySuccess('集合已更新')
      } else {
        await this.createCollection(payload)
        this.notifySuccess('集合已创建')
      }

      this.showForm = false
      this.editingId = ''
    },

    // TODO [阶段 3 · 集合 CRUD] @todo VUE2-2.2
    // 目标：删除走 action → mutation → 新数组，组件不缓存旧引用；并给出确认与提示
    // 输入：collection（含 id、name、requests）
    // 输出：window.confirm 确认后 dispatch('collections/deleteCollection', id)；toast 提示“集合已删除”
    // 验收：点删除出现确认框且文案含请求数；确认后列表少一项、刷新后仍不存在；取消则列表不变
    // 提示：Vue 2 里 state.collections = next 仍响应式，真正的问题是组件把旧数组缓存进 data——本页只依赖 getter
    // 占位：方法为空，删除按钮点了没反应。
    removeCollection(collection) {
      void collection
    }

    /*
     * ── 模板结构说明 ───────────────────────────────────────────────
     *
     * [页头] “集合”标题 + 请求总数 + 新建按钮。
     *   新建按钮始终可见，不做权限/空态隐藏——空列表时更需要它。
     *
     * [集合卡片] 名称、描述、baseUrl、请求数、颜色点。
     *   整张卡片不是链接，只有名称是 router-link：卡片里还有“编辑/删除”按钮，
     *   整卡可点会导致点按钮时也触发导航（需要额外 .stop，容易漏）。
     *   baseUrl 用 <code> 展示，长地址换行而不是撑破布局。
     *
     * [同页表单] 新建与编辑共用一个表单，标题随 editingId 变化。
     *   表单出现在列表上方而不是弹窗：无 UI 库、无遮罩层、移动端也简单。
     *   代价是表单与列表争夺视觉焦点；用 AppPanel 的 tone="accent" 区分。
     *
     * [空态] 没有集合时显示 EmptyState + “新建集合”按钮；
     *   表单仍可通过页头按钮打开，不会出现“空页面无路可走”。
     *
     * ── 数据流 ────────────────────────────────────────────────────
     * 新建：openCreate → form 重置 → 填写 → submitForm → validate → dispatch createCollection
     *   → mutation push → getter 更新 → 列表出现 → 关闭表单。
     * 编辑：openEdit(collection) → 复制字段 → submitForm → dispatch saveCollection({id, patch})
     *   → mutation splice 替换 → 列表更新 → 关闭表单。
     * 删除：confirm → dispatch deleteCollection → filter 新数组 → 列表更新。
     * 三条路径都不经过本地副本，视图只依赖 getter。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 新建空名称，应被 validate 拦截且不写 store；
     * 2. 新建后刷新页面，集合仍在（persist）；
     * 3. 编辑集合名，取消表单，列表不应变化；
     * 4. 删除含请求的集合，确认框文案应显示请求数；
     * 5. 连续新建两个集合，id 不应重复（createId）。
     */
  }
}
</script>

<!--
  @card VUE2-4.9 $refs 也可以指向 DOM：模板 ref 在 mounted 后才可读，v-for 内的 ref 是数组；Vue 2 不保证数组顺序与数据顺序一致。
-->
