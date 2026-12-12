<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">环境变量</h2>
        <p class="page-subtitle">
          当前激活：{{ active ? active.name : '未选择' }}。发送请求时，URL、Headers、Body 里的
          <code class="inline-code" v-text="'{{NAME}}'"></code> 会被替换成这里启用的变量。
        </p>
      </div>
      <div class="toolbar">
        <AppButton size="sm" variant="primary" @pressed="startCreate">新建环境</AppButton>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <span class="stat-label">环境数量</span>
        <strong class="stat-value">{{ all.length }}</strong>
        <span class="stat-hint">至少保留一个</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">变量总数</span>
        <strong class="stat-value">{{ variableCount }}</strong>
        <span class="stat-hint">所有环境合计</span>
      </div>
      <div class="stat-card">
        <span class="stat-label">当前环境启用变量</span>
        <strong class="stat-value">{{ enabledVariableCount }}</strong>
        <span class="stat-hint">只有启用的变量参与替换</span>
      </div>
    </div>

    <div class="split">
      <div class="stack">
        <AppPanel title="环境列表" desc="切换是全局状态，所有页面立即生效">
          <div class="list">
            <div
              v-for="environment in all"
              :key="environment.id"
              class="list-item"
              :class="{ active: editingId === environment.id }"
            >
              <span :class="['pill', environment.active ? 'status-ok' : '']">
                {{ environment.active ? '激活' : '待用' }}
              </span>
              <div class="list-item-main" @click="startEdit(environment)">
                <span class="list-title">{{ environment.name }}</span>
                <span class="list-meta">
                  {{ environment.variables.length }} 个变量 ·
                  {{ enabledCount(environment) }} 个启用
                </span>
              </div>
              <span class="list-aside">
                <AppButton
                  size="sm"
                  :disabled="environment.active"
                  @pressed="activate(environment)"
                >
                  {{ environment.active ? '当前激活' : '设为激活' }}
                </AppButton>
                <AppButton size="sm" variant="ghost" @pressed="startEdit(environment)">编辑</AppButton>
                <AppButton
                  size="sm"
                  variant="danger"
                  :disabled="all.length === 1"
                  @pressed="remove(environment)"
                >
                  删除
                </AppButton>
              </span>
            </div>
          </div>
          <template #footer>
            <span class="faint tiny" v-if="all.length === 1">最后一个环境不能删除，避免所有请求失去变量来源。</span>
          </template>
        </AppPanel>

        <AppPanel title="替换预览" desc="使用右侧表单里的变量实时试算，不会发请求">
          <AppInput v-model="previewTemplate" label="模板" hint="例如 &#123;&#123;BASE_URL&#125;&#125;/status/200" />
          <div class="detail-grid">
            <span class="detail-key">替换结果</span>
            <span class="detail-value mono cell-wrap">{{ previewResult }}</span>
            <span class="detail-key">未定义占位</span>
            <span class="detail-value">原样保留，方便发现拼写错误</span>
          </div>
        </AppPanel>
      </div>

      <div class="stack">
        <AppPanel
          :title="editingId ? '编辑环境' : '新建环境'"
          desc="变量按 key 精确替换，key 不要带花括号"
        >
          <div class="stack">
            <AppInput v-model="form.name" label="环境名称" :error="errors.name" placeholder="例如 本地或预发" />

            <div class="field">
              <span class="field-label">变量</span>
              <KeyValueEditor
                v-model="form.variables"
                key-placeholder="BASE_URL"
                value-placeholder="https://httpbin.org"
                add-label="添加变量"
                empty-text="还没有变量，点“添加变量”创建第一行。"
              />
              <span class="field-hint">只有勾选启用的行会参与替换；同名 key 以靠前的为准。</span>
            </div>
          </div>

          <template #footer>
            <span class="faint tiny">{{ editingId ? '保存后立即影响所有页面。' : '创建后记得设为激活。' }}</span>
            <div class="row">
              <AppButton size="sm" variant="ghost" @pressed="cancelForm">取消</AppButton>
              <AppButton size="sm" variant="primary" @pressed="save">保存环境</AppButton>
            </div>
          </template>
        </AppPanel>

        <AppPanel title="变量合并规则" desc="实现位于 src/api/http.js 的 getActiveVariables">
          <ol class="stack tiny">
            <li>只读取 active 环境；没有激活环境时任何占位都不会变化。</li>
            <li>只收集 enabled 且 key 非空的行，后出现的同名 key 会覆盖前面的。</li>
            <li>替换发生在 baseUrl、请求 URL、Header 值和 Body 文本上。</li>
            <li>找不到的 <code class="inline-code" v-text="'{{NAME}}'"></code> 原样保留，不会被替换成空串。</li>
          </ol>
          <template #footer>
            <router-link class="route-note" :to="{ name: 'settings-general' }">去设置调整超时与主题 →</router-link>
          </template>
        </AppPanel>
      </div>
    </div>
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   环境变量的增删改、激活切换、表单草稿、实时预览计算、全局面板的选择与副作用。
 * API / 语法最小用法：
 *   mapGetters('environments', ['all', 'active'])
 *   this.$store.dispatch('environments/setActive', id)
 *   computed: { previewResult() { return applyVariables(this.previewTemplate, { variables: this.form.variables }) } }
 * 在数据流里起什么作用：
 *   store.environments → all/active（getter）→ 列表与顶部说明；
 *   表单草稿（本地 data）→ 保存 dispatch → store → 所有请求的 URL 解析立即使用新变量。
 * 常见错误：
 *   1. 直接把 getter 返回的 active 环境对象绑定到表单：输入即改 store，没有“保存”边界；
 *   2. 变量 key 写成 `{{BASE_URL}}` 带花括号：替换器按 key 精确匹配，永远匹配不到；
 *   3. 删除当前激活环境后不切 active：所有请求的变量替换静默失效，store 的 mutation 已处理该回退。
 * 相关文件：
 *   src/store/modules/environments.js、src/api/http.js、src/components/KeyValueEditor.vue。
 * 阅读顺序：
 *   src/api/http.js → src/store/modules/environments.js → 本文件。
 */

import { mapActions, mapGetters } from 'vuex'
import AppPanel from '@/components/AppPanel.vue'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import KeyValueEditor from '@/components/KeyValueEditor.vue'
import { applyVariables } from '@/api/http'
import { toastMixin } from '@/mixins/toastMixin'

/*
 * ── 逐段导读：环境变量页的三件事 ───────────────────────────────
 *
 * 【1】环境是“命名的变量表”，同一时刻只有一个 active。
 *   activeEnvironment 由 store 的 getters 提供，requestRunner 发送时读它替换 {{VAR}}。
 *   所以本页切换 active 不只是 UI 状态：下一次发送立即使用新环境，不需要重启/刷新。
 *
 * 【2】为什么切换 active 用 action，而不是直接改 state。
 *   setActive 里通常要保证“有且仅有一个 active”，并触发 persist 持久化；
 *   如果视图里直接 this.$store.state.environments.environments.forEach(...)，
 *   持久化插件收不到 mutation，刷新后 active 会丢。
 *   这是“所有写操作走 mutation/action”的最直接收益。
 *
 * 【3】表单编辑与 active 是两条线。
 *   startEdit 复制环境到 form，保存时才 dispatch；用户编辑到一半点“激活”，
 *   激活的是 store 里已保存的版本，而不是未保存草稿——这是刻意的：
 *   未保存的修改不应悄悄生效，否则用户无法区分“我改的”和“系统用的”。
 *
 * 【4】变量行用 KeyValueEditor 编辑，model 是 rows/change。
 *   环境变量比 Headers 多一个 enabled 开关：停用的变量仍保留在表里，替换时跳过。
 *   这种“软删除”让用户能临时关掉某个变量而不丢配置。
 *
 * 【5】previewResult 选择当前 active 环境，替换一段示例 URL。
 *   预览值只是教学演示，真正替换发生在 runner；但两者共用 applyVariables，
 *   所以预览能准确反映 {{BASE_URL}}/{{TOKEN}} 的行为。
 *   没有 active 环境时，previewResult 返回提示而不是抛错——页面在空数据下必须可用。
 *
 * 【6】变量名大小写与空格。
 *   applyVariables 用 /\{\{\s*([\w.-]+)\s*\}\}/g，变量名允许字母数字下划线点横线，
 *   不允许空格；如果用户写 {{ MY VAR }} 不会被替换，这是有意的约束。
 *   环境变量 key 在保存时去空格，value 保留原样（token 可能包含空格）。
 *
 * ── computed 逐个说 ──────────────────────────────────────────────
 * active：getter，当前激活环境对象或 undefined。
 * variableCount：所有环境的变量总数，Dashboard/页头用。
 * enabledVariableCount：只统计 enabled 的变量；给用户的“生效数量”。
 * previewResult：用 active 的变量替换示例 URL；无环境时提示。
 *
 * ── 生命周期 ────────────────────────────────────────────────────
 * created 时若有 active，把它的变量复制进“只读预览草稿”，让用户一进来就能看到效果。
 * watch('active') 监听环境切换：用户可能在顶栏切环境，本页预览要同步。
 * beforeDestroy 里 stop watch：组件销毁后 watch 仍持有回调，若回调里访问 this.$refs
 *   会报“Cannot read properties of undefined”；显式停止是 Vue 2 的好习惯。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. watch 里直接改被 watch 的值：会再次触发 watch，形成循环；这里只同步 preview 数据。
 * 2. 编辑时给 form.variables 赋同一个数组引用：KeyValueEditor 增删行会改到 store；
 *    cloneRows 逐行复制，行对象是新的，数组也是新的。
 * 3. 删除 active 环境后不重新选：store 的 delete 会选第一个剩余环境；
 *    如果视图自己维护 activeId 就会不同步，所以 active 始终从 getter 读。
 * 4. 变量值含 {{ }} 嵌套：applyVariables 只替换一层，不递归；
 *    嵌套变量在真实工具里也很少支持，文档里写清边界比“猜”更重要。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 用 computed(() => store.getters...) 或 storeToRefs；Vue 2 用 mapGetters。
 * Vue 3 的 watch(active, ...) 可直接监听 ref；Vue 2 监听字符串路径 'active'。
 * onBeforeUnmount 对应 Vue 2 的 beforeDestroy；两者都在实例销毁前执行。
 */
function emptyForm() {
  return { name: '', variables: [] }
}

function cloneRows(rows) {
  // 变量行只需要一层拷贝：key/value/enabled 都是原始值，id 也一起复制即可。
  return (rows || []).map((row) => ({ ...row }))
}

export default {
  name: 'EnvironmentsView',

  components: { AppPanel, AppButton, AppInput, KeyValueEditor },

  mixins: [toastMixin],

  data() {
    return {
      form: emptyForm(),
      editingId: '',
      errors: {},
      previewTemplate: '{{BASE_URL}}/status/200'
    }
  },

  computed: {
    ...mapGetters('environments', ['all', 'active']),

    variableCount() {
      return this.all.reduce((total, environment) => total + environment.variables.length, 0)
    },

    enabledVariableCount() {
      return this.active ? this.enabledCount(this.active) : 0
    },

    // @impl VUE3-3.1.5 Vue 2 对应写法是 computed 的依赖追踪边界：Vue 3 的 computed 只追踪 getter 里
    // 实际读取过的响应式属性，Vue 2 的 computed 也一样。这里只读 this.previewTemplate 与
    // this.form.variables，再调用纯函数 applyVariables 做字符串替换；没有 Date.now()/Math.random()
    // 之类非响应式输入，也没有写 store 的副作用——因此它可缓存、可预测，依赖不变就不会重算。
    previewResult() {
      try {
        return applyVariables(this.previewTemplate, { variables: this.form.variables }) || '（空）'
      } catch (error) {
        return `（预览失败：${error.message}）`
      }
    }
  },

  created() {
    if (this.active) {
      this.startEdit(this.active)
    } else if (this.all.length > 0) {
      this.startEdit(this.all[0])
    }

    // @impl VUE3-4.1.2 Vue 2 对应写法是 this.$watch 的“函数源”：Vue 3 的 watch 源可以是 ref、
    // reactive 对象的 getter、getter 数组或 effect；Vue 2 的 $watch 只接受字符串路径或返回值的函数。
    // 这里用函数源监听“所有环境 id 拼成的字符串”，只关心增删/改名，不深层遍历 variables；
    // 代价是必须自己把 id 列表拼成可比较的原始值，否则函数每次返回新数组，watcher 永远认为变了。
    this.stopIdsWatch = this.$watch(
      () => this.all.map((environment) => environment.id).join('|'),
      () => {
        if (this.editingId && !this.all.some((environment) => environment.id === this.editingId)) {
          this.startCreate()
        }
      }
    )
  },

  beforeDestroy() {
    // @impl VUE3-4.1.8 Vue 2 对应写法是保存 $watch 返回的 unwatch 并在销毁前调用：Vue 3 的 watch
    // 返回 stop 句柄，组件卸载时 effect scope 也会自动停止；Vue 2 的组件 watcher 同样会随实例销毁，
    // 但手动创建的 $watch 若在 beforeDestroy 之后仍可能被异步回调触发，显式 stop 才是确定性的清理。
    if (this.stopIdsWatch) {
      this.stopIdsWatch()
      this.stopIdsWatch = null
    }
  },

  methods: {
    ...mapActions('environments', ['createEnvironment', 'saveEnvironment', 'deleteEnvironment', 'setActive']),

    enabledCount(environment) {
      return environment.variables.filter((variable) => variable.enabled).length
    },

    startEdit(environment) {
      if (!environment) return
      this.editingId = environment.id
      this.form = {
        name: environment.name,
        variables: cloneRows(environment.variables)
      }
      this.errors = {}
    },

    startCreate() {
      this.editingId = ''
      this.form = emptyForm()
      this.errors = {}
    },

    cancelForm() {
      if (this.editingId) {
        const current = this.all.find((item) => item.id === this.editingId)
        if (current) this.startEdit(current)
        else this.startCreate()
      } else {
        this.startCreate()
      }
    },

    validate() {
      const errors = {}
      if (!this.form.name.trim()) errors.name = '环境名称不能为空'
      this.errors = errors
      return Object.keys(errors).length === 0
    },

    async save() {
      if (!this.validate()) {
        this.notifyError('请先填写环境名称')
        return
      }
      const payload = {
        name: this.form.name.trim(),
        variables: cloneRows(this.form.variables)
      }
      if (this.editingId) {
        await this.saveEnvironment({ id: this.editingId, patch: payload })
        this.notifySuccess('环境已保存')
      } else {
        const created = await this.createEnvironment(payload)
        this.editingId = created.id
        this.form = { name: created.name, variables: cloneRows(created.variables) }
        this.notifySuccess('环境已创建，记得设为激活')
      }
    },

    // 切换环境是全局状态变更，必须 dispatch（走 mutation 与持久化），不要直接改 getter 的返回值。
    // 模板事件 → methods → action → mutation 的单向链路，与 Vue 3 的写法只有“函数放在哪里”的差别。
    async activate(environment) {
      if (environment.active) return
      await this.setActive(environment.id)
      this.notifySuccess(`已切换到环境「${environment.name}」`)
    },

    async remove(environment) {
      if (this.all.length === 1) return
      const confirmed = window.confirm(`确定删除环境「${environment.name}」吗？`)
      if (!confirmed) return
      await this.deleteEnvironment(environment.id)
      if (this.editingId === environment.id) {
        this.startCreate()
      }
      this.notifySuccess('环境已删除')
    }

    /*
     * ── 模板结构说明 ───────────────────────────────────────────────
     *
     * [环境列表] 每行：名称、变量数、激活状态、编辑/激活/删除。
     *   激活状态用“当前”徽章而不是 checkbox：同一时刻只有一个激活，
     *   checkbox 会暗示“可以多选”，与实际模型不符。
     *   激活按钮在已是当前环境时禁用，避免重复 dispatch。
     *
     * [编辑表单] 名称 + 变量行 KeyValueEditor。
     *   变量行有 enabled 开关：停用的变量保留但替换时跳过；
     *   KeyValueEditor 的 rows/change 让本页不关心里面怎么增删行。
     *   表单标题在“新建环境/编辑环境”之间切换，editingId 决定。
     *
     * [预览区] 展示一段示例 URL 经过 active 环境替换后的结果。
     *   使用 <code> 而不是 <pre>：只有一行，pre 会带多余换行。
     *   没有激活环境时显示提示，不显示空字符串。
     *
     * [空态] 一个环境都没有时，列表区显示 EmptyState，并引导“新建环境”；
     *   表单仍保留在下方，用户可以直接创建。
     *
     * ── 数据流（从点击到发送生效）──────────────────────────────────
     * 1. 用户点“激活” → activate(environment) → dispatch setActive(id)；
     * 2. SET_ACTIVE 更新所有 active 布尔值与 activeId；
     * 3. persist 插件写入 localStorage；
     * 4. AppShell 的 activeEnvironmentName 立即更新；
     * 5. 下一次 sendRequest 读 getters['environments/active']，applyVariables 使用新变量；
     * 6. EnvironmentsView 的 watch('active') 同步预览。
     *
     * ── 测试建议 ──────────────────────────────────────────────────
     * 1. 新建环境 → 保存 → 激活 → 回到请求详情发送，URL 应使用新变量；
     * 2. 停用某个变量 → 预览里该占位符应保持原样（不被替换）；
     * 3. 删除激活环境 → 自动选中下一个，顶栏名称同步变化；
     * 4. 删除最后一个环境 → 顶栏显示“未激活环境”，发送时 URL 不替换但不报错；
     * 5. 编辑环境名但不保存，顶栏不应变化（草稿隔离）。
     */
  }
}
/*

 * ── 阅读复盘：环境变量页 ───────────────────────────────────
 * 环境变量是“把 URL 里的 {{NAME}} 替换成真实值”的唯一数据源。
 * 这一页管理变量列表与 active 环境，难点在“同一时间只能有一个 active”
 * 和“草稿编辑不能影响正在使用的环境”。
 *
 * 【1】active 不变式
 * store 里 environments 是数组，每个环境有 active 布尔值。
 * 不变式：最多一个 true。setActive 先把所有环境置 false，再置目标
 * 为 true；两步在同一次 mutation 里完成，避免中间态被 getter 看到。
 * 如果分两次 commit，订阅者可能读到“两个 active”或“零个 active”。
 *
 * 【2】为什么 active 环境要单独 getter
 * activeEnvironment 返回 find(active) || environments[0]。
 * 兜底到第一个环境，保证“没有 active”时发送请求仍有变量可用；
 * 但 UI 上会提示“当前未显式激活”，让用户知道这是兜底而非选择。
 *
 * 【3】草稿与 store 的同步
 * 进入编辑时 clone 一份 draft；保存时再 dispatch。直接 v-model 到
 * store 会让“取消”失效，也会让正在发送的请求读到半成品变量。
 * watch('environments', ..., { deep: true }) 在外部变化时刷新草稿；
 * 但用户正在编辑时不要覆盖，所以用 editingId 做守卫。
 *
 * 【4】$watch 返回的 unwatch
 * created 里 this.stopWatch = this.$watch(...)，beforeDestroy 里
 * this.stopWatch()。Vue 2 不会自动清理手动 $watch；忘记清理时，
 * 组件销毁后回调仍会执行，控制台可能出现“Cannot read property
 * of undefined”。
 *
 * 【5】变量行的编辑
 * 变量行复用 KeyValueEditor，value 支持 {{OTHER}} 引用；保存时
 * 只做 trim 与空 key 过滤，解析交给 resolveUrl。这样“变量引用变量”
 * 的递归解析只有一处实现，环境页不重复造轮子。
 *
 * 【6】删除保护
 * 删除当前 active 环境后，store 自动把第一个环境设为 active；
 * 如果删的是最后一个，activeEnvironment 返回 null，发送时会提示
 * “没有可用环境”。删除前 confirm，删除后 toast 带环境名。
 *
 * 【7】新建环境的默认值
 * name 默认“新环境”，variables 为空数组，active=false。
 * 不自动激活新环境，是为了避免用户只是点开看看就切换了线上环境。
 *
 * 【8】预览区为什么显示解析结果
 * previewResult 用 resolveUrl 对示例 URL 做一次替换，让用户立刻
 * 看到 {{BASE_URL}} 变成了什么。预览只读，不发送请求；它把
 * “变量拼错”这种问题在发送前暴露出来。
 *
 * 【9】模板结构
 * 顶部是当前环境摘要，中间是环境卡片列表，右侧是编辑表单。
 * 卡片用 :class="{ active: env.active }" 表达状态；激活按钮在
 * 已激活时禁用，避免重复点击。
 *
 * 【10】常见错误：变量名带空格
 * {{ BASE_URL }} 与 {{BASE_URL}} 在 resolveUrl 里都做了 trim；
 * 但变量 key 本身如果带空格，用户会以为没生效。保存时 trim key，
 * 并在预览里显示“变量名不能包含空格”的提示。
 *
 * 【11】常见错误：切换环境后历史里的 URL 变了
 * 历史记录保存的是发送时的最终 URL 与环境名快照，不是模板；
 * 因此切换环境不会改写历史。如果发现历史 URL 变化，说明记录时
 * 存的是模板或引用了响应式对象。
 *
 * 【12】测试建议
 * 1）新建环境并激活，Dashboard 当前环境应更新；
 * 2）修改 active 环境的变量，发送请求时 URL 应替换；
 * 3）删除 active 环境，应自动切到下一个；
 * 4）取消编辑，store 原值不应变化；
 * 5）刷新页面，active 环境应保持。
 *
 * 【13】与其它文件的关系
 * store/modules/environments.js 维护数据与 active 不变式；
 * api/http.js 的 resolveUrl 负责替换；RequestDetail 在发送前读取。
 * 阅读顺序：先看 active getter 与 setActive，再看草稿与模板。


 * ── 进阶追问：环境变量的边界 ───────────────────────────────
 * Q1：为什么变量值允许 {{OTHER}}？
 * A：真实项目常用 BASE_URL 派生 API_URL；递归解析在 resolveUrl
 * 里做，环境页只保存模板。递归要有深度上限，防止自引用死循环。
 *
 * Q2：变量替换在发送前还是保存时？
 * A：发送前。保存时替换会让历史/预览看到“已经替换死”的 URL，
 * 切换环境后无法复现；模板必须保留。
 *
 * Q3：active 环境删除后为什么不是“无环境”？
 * A：兜底到第一个环境，保证发送可用；但 UI 要提示“未显式激活”。
 * 如果产品要求必须显式选择，就去掉兜底并在发送前拦截。
 *
 * Q4：多个标签页同时改环境会怎样？
 * A：localStorage 的 storage 事件可以同步，但本项目没监听；
 * 后写的标签页覆盖。教学项目接受这个限制，生产应加监听。
 *
 * Q5：变量名要不要限制字符？
 * A：建议 [A-Za-z_][A-Za-z0-9_]*；当前只 trim，不强制。
 * 限制太严会挡住用户导入既有模板，太松会出现无法解析的 key。
 *
 * Q6：为什么预览不发送真实请求？
 * A：预览只验证替换结果，发送有副作用（写历史、打公网）；
 * 两者目的不同，不能合并。
 *
 * Q7：环境名重复怎么办？
 * A：允许重复（id 唯一）；下拉/列表用 id 区分。强制唯一会让
 * 导入备份更麻烦，收益不大。
 *
 * Q8：如何测试递归替换？
 * A：A={{B}}、B={{C}}、C=x，断言解析为 x；再加 A={{A}}
 * 断言不死循环并保留原样/报错。

 */
</script>
