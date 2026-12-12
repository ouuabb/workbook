<script setup>
/**
 * CollectionDetailView.vue —— 集合详情页
 *
 * 1. 本文件教什么
 *    路由参数驱动页面：collectionId 来自 URL，页面只认 URL 不认「上一个页面传了什么」。
 *    同时对比三个容易混淆的 API：ref 在脚本里的 .value、模板里的自动解包、toRef。
 * 2. 这些 API 的最小用法
 *    const id = computed(() => String(route.params.collectionId))
 *    const name = toRef(draft, 'name'); name.value = 'x'  // 脚本
 *    <input v-model="name">{{ name }}                      // 模板，不写 .value
 * 3. 本文件在数据流里起什么作用
 *    URL → collectionId → store.byId() → 渲染集合；编辑表单先写本地 draft，
 *    点「保存」才一次性提交给 store，所以输入过程中 store 里的数据不变。
 * 4. 常见错误
 *    - 用 `const { name } = draft` 解构后直接 v-model，写回去的是快照。
 *    - 只在 setup 里同步一次 draft，切换到另一个集合后表单还显示旧名字。
 * 5. 相关文件
 *    ../stores/collections.js、./RequestDetailView.vue、../router/index.js
 * 6. 阅读顺序
 *    先看 collectionId/collection 两个 computed，再看 syncDraft 与 saveInfo。
 */

//
// 【二十二、状态清单复盘】
// 1. collectionId：路由参数归一化。
// 2. collection：store 查询结果，可能为 null。
// 3. draft：集合信息的编辑草稿。
// 4. draftName：draft.name 的 ref 视图。
// 5. pendingDelete：删除集合的两步确认标记。
// 6. showAdd：新增请求表单开关。
// 7. newRequest：新增请求的草稿。
// 8. 这些状态全部在 setup 内声明，模板只读。
//
// 【二十三、事件清单复盘】
// 1. @submit.prevent → saveInfo。
// 2. 撤销修改 → syncDraft。
// 3. 删除集合 → removeCollection 两步。
// 4. 新增请求表单提交 → addNewRequest。
// 5. 请求行删除 → removeRequestById。
// 6. 请求名链接 → RouterLink 到详情。
//
// 【二十四、易错点】
// 1. 忘记 immediate，首次进入草稿为空。
// 2. 用 draft 名称渲染标题却不更新，标题不跟随输入。
// 3. 删除集合后仍停留在旧路由。
// 4. 新增请求后不检查 store 返回值。
// 5. 列表 key 用索引。


//
// 【十九、延伸：集合与请求的关系】
// 1. 一个集合下挂多个请求，顺序即数组顺序。
// 2. 删除集合是级联删除，删除请求只影响单条。
// 3. 集合的 baseUrl 是请求 URL 的默认前缀。
// 4. 请求里写绝对地址时忽略 baseUrl。
// 5. 复制集合时连请求一起复制，id 全部重新生成。
//
// 【二十、表单校验的层次】
// 1. 浏览器原生 required 提供第一层。
// 2. 提交函数里再做 trim 与空值判断。
// 3. store 里不重复校验业务规则，只保证结构。
// 4. 错误提示就近显示在表单下方。
// 5. 校验失败不关闭表单、不清空输入。
//
// 【二十一、练习】
// 1. 集合支持排序与拖拽。
// 2. 请求支持复制一份。
// 3. baseUrl 改了之后批量改写相对 URL。
// 4. 集合支持导入 OpenAPI。

// ────────────────────────────────────────────────────────────
// 本文件精读：集合详情页
// 路由参数 → store 查询 → 响应式草稿 → 保存；再加一个请求列表
// ────────────────────────────────────────────────────────────
//
// 【一、页面职责】
// 1. 展示集合名称、描述、baseUrl，并允许编辑保存。
// 2. 列出集合下的请求，支持新增、删除、进入请求详情。
// 3. 不发送请求：发送是 RequestDetailView 的事。
// 4. 本页的「保存」是整份草稿提交，而不是逐字段提交。
//
// 【二、数据流】
// 1. URL 里的 :collectionId 是唯一来源。
// 2. collectionId → collection（store 里查到的对象）。
// 3. collection → syncDraft → 三个草稿字段。
// 4. 用户改草稿 → 点保存 → updateCollection → store 持久化。
// 5. 请求列表直接从 collection.requests 渲染，不另开一份副本。
// 6. 删除请求后列表随之变化，因为读的是同一个响应式数组。
//
// 【三、collectionId 为什么用 computed】
// 1. route.params 是响应式的，但只在取用时读取。
// 2. 包一层 computed 后，URL 变化会重新求值。
// 3. 不包的话，setup 里取到的只是当时的字符串快照。
// 4. String(...) 与 ?? '' 是防御性写法：
//    params 可能是 undefined，也可能是数组（重复参数）。
// 5. 模板里写 collectionId 会自动解包，不用 .value。
//
// 【四、collection 的查询方式】
// 1. collectionsStore.byId(id) 内部是数组 find。
// 2. 返回 undefined 时用 ?? null 归一成 null。
// 3. 模板用 v-if="collection" 判断，null 时走底部空状态。
// 4. 为什么不让 store 抛错？页面需要能优雅处理「已被删除」。
// 5. 集合被别处删除时，byId 会在响应式更新后返回 null。
//
// 【五、草稿为什么用 reactive 而不是 ref】
// 1. reactive({ name, description, baseUrl }) 返回代理对象。
// 2. 脚本里写 draft.name，不用 draft.value.name。
// 3. 模板里同样直接写 draft.baseUrl，v-model 也能用。
// 4. 对象字段固定时 reactive 更顺手；需要整体替换时才用 ref。
// 5. 如果将来草稿要能整体重置成另一个对象，改成 ref 更合适。
// 6. 注意：reactive 解构会丢响应式，所以本文件没有 const { name } = draft。
//
// 【六、toRef 与模板解包】
// 1. draftName = toRef(draft, 'name') 给 name 单独建一个 ref。
// 2. 它和 draft.name 是同一份数据，读写互相可见。
// 3. 为什么单独建？AppInput 的 v-model 需要一个可写的 ref 形态，
//    模板里也能少写一层 draft.。
// 4. 与解构的区别：解构拿到的是字面量快照，改它不会写回 draft。
// 5. 脚本里改 draftName 必须写 .value；模板里写 draftName 即可。
// 6. 这两条规则在本文件同时出现，正好对照学习。
//
// 【七、syncDraft 的作用】
// 1. 把 store 里已保存的集合信息复制进草稿。
// 2. 三个字段分别赋值，保持 reactive 对象的同一个引用。
// 3. 为什么不写 draft = {...}？
//    reactive 对象重新赋值会断开所有已建立的绑定。
// 4. 草稿初始化与「撤销修改」按钮都调用它。
// 5. 它是幂等的，调用多少次结果一样。
//
// 【八、watch 为什么加 immediate】
// 1. watch 默认惰性：源不变就不会执行。
// 2. 首次进入页面，collection 已经取到，但草稿还是空字符串。
// 3. immediate: true 让 watcher 建立时先跑一次回调。
// 4. 于是首次进入和「集合 A 切到集合 B」复用同一段同步逻辑。
// 5. 如果不加，就要在 setup 里再手写一次 syncDraft()，
//    两处逻辑将来容易漏改。
// 6. 回调里把 pendingDelete 复位：
//    换了集合，之前「确认删除」的状态不应继续有效。
//
// 【九、为什么是浅监听】
// 1. 监听源是 collection，一个 computed。
// 2. 路由切换时 computed 返回的是另一个对象，引用变化足以触发。
// 3. 不需要 deep：集合对象内部的修改由 store 负责，草稿不跟它同步。
// 4. 如果加了 deep，导入数据后可能频繁触发，覆盖用户正在编辑的内容。
//
// 【十、saveInfo】
// 1. 把整份草稿展开成新对象传给 updateCollection。
// 2. 为什么要 {...draft}？避免把 reactive 代理对象直接交给 store，
//    也避免调用方后续改草稿时影响 store 内部引用。
// 3. updateCollection 只取白名单字段，多余字段会被忽略。
// 4. 保存后再调一次 syncDraft()，让草稿与 store 完全一致。
// 5. 最后 toast 提示，用户知道操作成功。
// 6. 表单用 @submit.prevent，回车提交与按钮点击走同一条路径。
//
// 【十一、删除集合为什么两步】
// 1. 删除集合会连带删除它下面的全部请求，不可恢复。
// 2. 第一次点击只把 pendingDelete 置 true，按钮文案变为「确认删除」。
// 3. 第二次点击才真正调用 store 的 removeCollection。
// 4. 删除后必须 router.replace('/collections')：
//    当前路由已经指向不存在的集合，用 push 会留下无效历史。
// 5. 为什么不弹模态框？两步按钮更轻，且不需要焦点管理。
//
// 【十二、新增请求】
// 1. showAdd 控制表单展开与收起，默认收起。
// 2. newRequest 是独立的 reactive 对象，和草稿互不影响。
// 3. addRequest 先 trim URL，空值直接提示并返回。
// 4. 名称留空时用「未命名请求」兜底，避免列表出现空标题。
// 5. store.addRequest 返回创建出的请求；返回假值时说明集合已不存在。
// 6. 创建成功后清空表单、收起表单，并跳转到新请求详情——
//    用户创建后几乎一定要编辑，省一次点击。
// 7. 跳转用 router.push，保留「返回集合」的历史。
//
// 【十三、删除请求的取舍】
// 1. 行内删除没有二次确认，直接执行。
// 2. 为什么集合要确认而请求不要？
//    请求是单条、损失小；集合会连带删除一批数据。
// 3. 删除后 toast 提示，用户仍能感知发生了什么。
// 4. 如果误删，只能靠重新创建或导入备份。
// 5. 更好的做法是「撤销」提示条，留给练习。
//
// 【十四、模板逐段】
// 1. 根元素 v-if="collection"：集合不存在时整块不渲染。
// 2. header：面包屑 → 标题（草稿名）→ 请求数与 baseUrl 摘要。
// 3. 右上角：删除集合按钮，两步确认后变成两个按钮。
// 4. 「集合信息」面板：form-grid 两列，最后一行 description 占满。
// 5. 表单底部：保存与撤销修改，type 明确区分 submit 与 button。
// 6. 「请求列表」面板 actions 插槽放「新增请求 / 收起」。
// 7. 新增表单：名称、方法、URL、添加按钮，回车也能提交。
// 8. 列表为空时显示 EmptyState，否则渲染 ul > li 行。
// 9. 每行：方法徽章、请求名链接、URL、删除按钮。
// 10. 底部空状态：集合不存在时给出回列表链接。
//
// 【十五、样式】
// 1. .collection-detail 用 grid + 18px 间距，区块之间不写 margin。
// 2. .page-head 两端对齐，标题与操作按钮分居左右。
// 3. .form-grid 固定两列 minmax(0, 1fr)，防止内容撑破列宽。
// 4. .field--wide 跨满两列，用于长文本描述。
// 5. .add-request 四列：名称、方法、URL、按钮。
// 6. .request-row 四列：徽章 64px、名称、URL、删除按钮。
// 7. 长名称与长 URL 用 ellipsis 截断，hover 可看完整值。
// 8. 行分隔用虚线，比实线更轻，列表不显笨重。
//
// 【十六、反例】
// 1. const { name } = draft 后 v-model="name"：写回的是快照。
// 2. watch 不加 immediate：首次进入输入框是空的。
// 3. 直接 v-model="collection.name"：输入即写 store，撤销不可能。
// 4. 删除集合后 router.push 而不是 replace：后退回到 404。
// 5. 新增请求后不跳转：用户还要再点一次。
// 6. 在 computed 里调用 store 的写方法：computed 必须是纯的。
// 7. 用索引做 v-for 的 key：删除中间行后行状态错位。
//
// 【十七、练习】
// 1. 给「保存」按钮加「有改动才可用」的判断。
// 2. 请求列表按方法筛选。
// 3. 新增请求时粘贴完整 URL，自动拆出 baseUrl。
// 4. 删除请求后提供撤销。
// 5. 观察集合被删除后，v-if 与空状态如何切换。
//
// 【十八、与 Vue 2 的对照】
// 1. this.$route.params → useRoute() 的响应式 route。
// 2. data() 返回对象 → reactive()。
// 3. this.$refs → ref(null) + 模板 ref。
// 4. computed 的 getter 写法在组合式里保持不变。
//
// ────────────────────────────────────────────────────────────

import { computed, reactive, ref, toRef, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import RequestMethodBadge from '@/components/RequestMethodBadge.vue'
import { METHODS } from '@/api/http'
import { useToast } from '@/composables/useToast'
import { useCollectionsStore } from '@/stores/collections'

const route = useRoute()
const router = useRouter()
const collectionsStore = useCollectionsStore()
const { push } = useToast()

/**
 * id 用 computed 包一层，而不是 `route.params.collectionId`：
 * params 是响应式的，直接取一次就固化了；包成 computed 才能跟着 URL 变。
 */
const collectionId = computed(() => String(route.params.collectionId ?? ''))
const collection = computed(() => collectionsStore.byId(collectionId.value) ?? null)

// 编辑草稿：只有点保存才写入 store，输入过程中不影响其它页面
const draft = reactive({ name: '', description: '', baseUrl: '' })

// TODO [阶段 3 · 集合 CRUD] @todo VUE3-2.3.2
// 目标：为 draft.name 建一个可写的 ref 视图，让 v-model 直接绑它，又不丢失与 draft 的连接
// 输入：reactive 草稿 draft { name, description, baseUrl }
// 输出：draftName，读写都作用在 draft.name 上
// 验收：改 draftName 后 draft.name 同步变化（保存能落库）；解构写法 const { name } = draft 则不生效
// 提示：toRef(draft, 'name') 返回 ref，脚本里要 .value，模板里自动解包
// 占位实现：draftName 是独立 ref，与 draft.name 没有连接（保存时 name 不会更新）。
const draftName = ref('')

/**
 * @card VUE3-2.1.3 — 模板自动解包：模板里写 {{ draftName }} / v-model="draftName" 不加 .value，脚本里仍必须写 .value。
 */
function syncDraft() {
  // @card VUE3-2.1.2 — 脚本里的 .value 规则：ref 是盒子，读写都要经过 .value。
  draftName.value = collection.value?.name ?? ''
  draft.name = collection.value?.name ?? ''
  draft.description = collection.value?.description ?? ''
  draft.baseUrl = collection.value?.baseUrl ?? ''
}

const pendingDelete = ref(false)

// TODO [阶段 3 · 集合 CRUD] @todo VUE3-4.1.4
// 目标：用 watch(collection, { immediate: true }) 让「首次进入」和「A 切到 B」复用同一段草稿同步
// 输入：collection（computed，路由切换时整体换成另一个对象或 null）
// 输出：首屏立刻 syncDraft()，切换集合后草稿跟着换、pendingDelete 复位
// 验收：直接打开 /collections/x 时输入框已有名称；在页面内切到另一个集合，表单内容随之更新
// 提示：watch 默认惰性；immediate 让回调建立时先跑一次；源是整对象替换，浅监听即可
// 占位实现：只在 setup 顶层同步一次，路由切换后草稿不跟随（页面仍可正常打开）。
syncDraft()

function saveInfo() {
  collectionsStore.updateCollection(collectionId.value, { ...draft })
  syncDraft()
  push('集合信息已保存', 'ok')
}

function removeCollection() {
  if (!pendingDelete.value) {
    pendingDelete.value = true
    return
  }
  collectionsStore.removeCollection(collectionId.value)
  push('集合已删除', 'warn')
  router.replace('/collections')
}

const showAdd = ref(false)
const newRequest = reactive({ name: '', method: 'GET', url: '' })

function addRequest() {
  const url = newRequest.url.trim()
  if (!url) {
    push('先填一个 URL', 'warn')
    return
  }
  const created = collectionsStore.addRequest(collectionId.value, {
    name: newRequest.name.trim() || '未命名请求',
    method: newRequest.method,
    url,
  })
  if (!created) {
    push('集合不存在，可能已被删除', 'error')
    return
  }
  newRequest.name = ''
  newRequest.url = ''
  showAdd.value = false
  router.push(`/collections/${collectionId.value}/requests/${created.id}`)
}

function removeRequest(requestId) {
  collectionsStore.removeRequest(collectionId.value, requestId)
  push('请求已删除', 'warn')
}
</script>

<template>
  <div v-if="collection" class="collection-detail">
    <header class="page-head">
      <div>
        <RouterLink class="crumb" to="/collections">← 全部集合</RouterLink>
        <h1 class="page-head__title">{{ draftName || '未命名集合' }}</h1>
        <p class="page-head__hint">
          {{ collection.requests.length }} 条请求 · baseUrl
          <code>{{ collection.baseUrl || '未设置' }}</code>
        </p>
      </div>
      <div class="page-head__actions">
        <AppButton v-if="!pendingDelete" variant="quiet" @click="pendingDelete = true">删除集合</AppButton>
        <template v-else>
          <AppButton variant="danger" @click="removeCollection">确认删除</AppButton>
          <AppButton variant="quiet" @click="pendingDelete = false">取消</AppButton>
        </template>
      </div>
    </header>

    <AppPanel title="集合信息" subtitle="点保存才会写回 store，其它页面立刻能看到新名字">
      <form class="form-grid" @submit.prevent="saveInfo">
        <label class="field">
          <span class="field__label">名称</span>
          <AppInput v-model="draftName" placeholder="集合名称" />
        </label>
        <label class="field">
          <span class="field__label">baseUrl</span>
          <AppInput v-model="draft.baseUrl" placeholder="https://api.example.com" />
        </label>
        <label class="field field--wide">
          <span class="field__label">描述</span>
          <AppInput v-model="draft.description" placeholder="集合用途" @enter="saveInfo" />
        </label>
        <div class="form-grid__actions">
          <AppButton type="submit">保存</AppButton>
          <AppButton variant="quiet" type="button" @click="syncDraft">撤销修改</AppButton>
        </div>
      </form>
    </AppPanel>

    <AppPanel title="请求列表" subtitle="点请求名进入编辑与发送；发送记录会进历史">
      <template #actions>
        <AppButton variant="ghost" size="sm" @click="showAdd = !showAdd">
          {{ showAdd ? '收起' : '新增请求' }}
        </AppButton>
      </template>

      <form v-if="showAdd" class="add-request" @submit.prevent="addRequest">
        <AppInput v-model="newRequest.name" placeholder="请求名称，例如：查询用户" />
        <select v-model="newRequest.method" class="add-request__method" aria-label="请求方法">
          <option v-for="method in METHODS" :key="method" :value="method">{{ method }}</option>
        </select>
        <AppInput v-model="newRequest.url" placeholder="/users 或 https://api.example.com/users" @enter="addRequest" />
        <AppButton type="submit">添加</AppButton>
      </form>

      <EmptyState
        v-if="!collection.requests.length"
        title="这个集合还没有请求"
        hint="新增一条，填上 URL 就能发送"
      />

      <ul v-else class="request-list">
        <li v-for="request in collection.requests" :key="request.id" class="request-row">
          <RequestMethodBadge :method="request.method" />
          <RouterLink class="request-row__name" :to="`/collections/${collection.id}/requests/${request.id}`">
            {{ request.name }}
          </RouterLink>
          <code class="request-row__url">{{ request.url }}</code>
          <AppButton variant="quiet" size="sm" @click="removeRequest(request.id)">删除</AppButton>
        </li>
      </ul>
    </AppPanel>
  </div>

  <EmptyState v-else title="集合不存在" hint="可能已经被删除，回列表看看其它集合">
    <RouterLink class="link-button" to="/collections">回到集合列表</RouterLink>
  </EmptyState>
</template>

<style scoped>
.collection-detail {
  display: grid;
  gap: 18px;
}

.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-head__title {
  margin: 6px 0 0;
  font-size: 24px;
}

.page-head__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.page-head__hint code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2);
}

.page-head__actions {
  display: flex;
  gap: 8px;
}

.crumb {
  font-size: 12px;
  color: var(--muted);
  text-decoration: none;
}

.crumb:hover {
  color: var(--primary);
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form-grid__actions {
  display: flex;
  gap: 8px;
  grid-column: 1 / -1;
}

.field {
  display: grid;
  gap: 6px;
}

.field--wide {
  grid-column: 1 / -1;
}

.field__label {
  font-size: 12px;
  color: var(--muted);
}

.add-request {
  display: grid;
  grid-template-columns: minmax(140px, 0.8fr) 100px minmax(0, 2fr) auto;
  gap: 8px;
  padding-bottom: 12px;
  margin-bottom: 8px;
  border-bottom: 1px dashed var(--line);
}

.add-request__method {
  height: 34px;
  padding: 0 8px;
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}

.request-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.request-row {
  display: grid;
  grid-template-columns: 64px minmax(120px, 0.8fr) minmax(0, 2fr) auto;
  align-items: center;
  gap: 10px;
  padding: 9px 0;
  border-top: 1px dashed var(--line);
  font-size: 13px;
}

.request-row:first-child {
  border-top: 0;
}

.request-row__name {
  color: var(--text);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.request-row__name:hover {
  color: var(--primary);
}

.request-row__url {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--muted);
}
</style>
