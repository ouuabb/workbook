<script setup>
/**
 * CollectionsView.vue —— 集合列表页
 *
 * 1. 本文件教什么
 *    列表页的标准形态：一个派生出来的统计数字（computed）、一个受控的新建表单、
 *    行内的「删除 → 确认」二次确认，以及列表与 store 的单一数据源关系。
 * 2. 这些 API 的最小用法
 *    const total = computed(() => list.reduce((n, c) => n + c.requests.length, 0))
 *    const draft = reactive({ name: '' }); store.createCollection({ ...draft })
 * 3. 本文件在数据流里起什么作用
 *    读 collections store 渲染卡片；新建/删除都调 store 的 action，页面自己不保存副本，
 *    所以任何页面改了集合，这里刷新后立刻可见（同一份 store 状态）。
 * 4. 常见错误
 *    - 把 `collectionsStore.collections` 拷贝到本地 ref 再渲染，改完两边不同步。
 *    - 删除时只删 `collection.requests` 忘记了集合本身，或者删错了对象。
 * 5. 相关文件
 *    ../stores/collections.js、./CollectionDetailView.vue
 * 6. 阅读顺序
 *    先看结尾的 create()/remove()，回到模板看它们被谁调用。
 */
// ────────────────────────────────────────────────────────────
// 本文件精读：集合列表页
// 数据结构上它只做两件事：列出集合、新建集合
// ────────────────────────────────────────────────────────────
//
// 【一、页面职责】
// 1. 集合是「一组请求」的容器，通常按业务域划分。
// 2. 列表页负责浏览与新建，具体编辑在集合详情页。
// 3. 这样拆的好处：列表页不需要加载单个集合的详情，
//    删除、新建这类低频操作也不会把详情页搞得很大。
//
// 【二、状态】
// - showForm：新建表单是否展开。默认收起，减少首屏噪音。
// - pendingDelete：待删除的集合 id（两步确认）。
//   用空字符串表示「没有待删除项」，比 null 更容易和模板比较。
// - draft：新建表单的字段。
//   为什么用 reactive？三个字段绑定在表单上，
//   提交时整体读取一次，不需要整体替换。
// - requestCount(id)：集合里的请求数量。
//   模板里调用它而不是预先算好 map，
//   因为集合数量少、计算成本低，简单优先。
//
// 【三、函数】
// - create()：trim 校验名称 → store.createCollection(draft)
//   → 关闭表单 → 清空 draft → 跳转新集合详情。
//   跳转让用户立刻开始加请求，减少一次点击。
// - remove(id)：两步确认后 removeCollection；
//   成功后 toast 提示。这里不做二次弹窗，保持轻量。
//
// 【四、模板】
// 1. 页头：「新建集合」按钮在右侧，符合常见后台布局。
// 2. 表单：只在 showForm 时渲染，取消按钮直接收起。
// 3. 网格：每个卡片显示名称、描述、请求数、基础地址。
// 4. 卡片整体是 RouterLink，点击区域大；
//    删除按钮单独放，避免误触跳转。
// 5. 空状态：引导用户新建第一个集合。
//
// 【五、样式】
// - 卡片网格用 repeat(auto-fill, minmax(...))，
//   不写死列数，窗口变宽自动多列。
// - 卡片 hover 抬升，暗示可点击。
// - 删除按钮在卡片内右下，视觉权重低。
//
// 【六、反例】
// 反例一：删除时不确认
//   问题：集合一旦删除，下面所有请求一起没；
//   本页用两步确认，成本最低。
// 反例二：新建后不跳转
//   问题：用户还要自己点进去，多一步。
// 反例三：用 index 作为 v-for 的 key
//   问题：删除中间项后，DOM 复用错位；
//   必须用集合 id。
// 反例四：draft 直接在模板里读 store
//   问题：输入会即时写入 store，用户取消也回不去。
//
// 【七、练习】
// 1. 加一个搜索框，按名称过滤集合。
// 2. 给卡片加颜色选择器，写入 collection.color。
// 3. 删除失败（不存在）时给出提示，观察 store 返回 false 的情况。
// 4. 把 requestCount 改成 computed 的 Map，比较性能。
//
// ────────────────────────────────────────────────────────────

import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import AppButton from '@/components/AppButton.vue'
import AppInput from '@/components/AppInput.vue'
import AppPanel from '@/components/AppPanel.vue'
import EmptyState from '@/components/EmptyState.vue'
import { useToast } from '@/composables/useToast'
import { useCollectionsStore } from '@/stores/collections'

const router = useRouter()
const collectionsStore = useCollectionsStore()
const { push } = useToast()

const showForm = ref(false)
const pendingDelete = ref('')
const draft = reactive({ name: '', description: '', baseUrl: '' })

/**
 * @impl VUE3-3.1.5 这里实现了 computed 的依赖边界：表达式只读了每个集合的
 * `requests.length`，没有读任何请求对象的字段。响应式是按「读到的属性」追踪的，
 * 所以增删请求会让它重算，而改某条请求的 url 不会——读得越少，失效越少。
 */
const requestCount = computed(() =>
  collectionsStore.collections.reduce((sum, collection) => sum + collection.requests.length, 0),
)

function create() {
  const name = draft.name.trim()
  if (!name) {
    push('先给集合起个名字', 'warn')
    return
  }
  const created = collectionsStore.createCollection({ ...draft })
  draft.name = ''
  draft.description = ''
  draft.baseUrl = ''
  showForm.value = false
  push(`已创建集合「${created.name}」`, 'ok')
  router.push(`/collections/${created.id}`)
}

function remove(collectionId) {
  if (pendingDelete.value !== collectionId) {
    // 第一次点击只是「进入确认态」，避免手滑直接删掉整组请求
    pendingDelete.value = collectionId
    return
  }
  collectionsStore.removeCollection(collectionId)
  pendingDelete.value = ''
  push('集合已删除', 'warn')
}
</script>

<template>
  <div class="collections">
    <header class="page-head">
      <div>
        <h1 class="page-head__title">集合</h1>
        <p class="page-head__hint">共 {{ collectionsStore.collections.length }} 个集合、{{ requestCount }} 条请求</p>
      </div>
      <AppButton :variant="showForm ? 'quiet' : 'primary'" @click="showForm = !showForm">
        {{ showForm ? '收起表单' : '新建集合' }}
      </AppButton>
    </header>

    <AppPanel v-if="showForm" title="新建集合" subtitle="集合是请求的分组，通常对应一个后端服务">
      <form class="form-grid" @submit.prevent="create">
        <label class="field">
          <span class="field__label">名称</span>
          <AppInput v-model="draft.name" placeholder="例如：用户服务" />
        </label>
        <label class="field">
          <span class="field__label">baseUrl</span>
          <AppInput v-model="draft.baseUrl" placeholder="https://api.example.com" />
        </label>
        <label class="field field--wide">
          <span class="field__label">描述</span>
          <AppInput v-model="draft.description" placeholder="一句话说明这个集合" @enter="create" />
        </label>
        <div class="form-grid__actions">
          <AppButton type="submit">创建</AppButton>
          <AppButton variant="quiet" type="button" @click="showForm = false">取消</AppButton>
        </div>
      </form>
    </AppPanel>

    <EmptyState
      v-if="!collectionsStore.collections.length"
      title="还没有集合"
      hint="集合把请求按服务分组，先新建一个，再往里加请求"
    >
      <AppButton @click="showForm = true">新建集合</AppButton>
    </EmptyState>

    <section v-else class="collection-list">
      <article v-for="collection in collectionsStore.collections" :key="collection.id" class="collection-card">
        <div class="collection-card__body">
          <h2 class="collection-card__name">
            <RouterLink :to="`/collections/${collection.id}`">{{ collection.name }}</RouterLink>
          </h2>
          <p class="collection-card__desc">{{ collection.description || '没有描述' }}</p>
          <p class="collection-card__meta">
            <code>{{ collection.baseUrl || '未设置 baseUrl' }}</code>
            <span>·</span>
            <span>{{ collection.requests.length }} 条请求</span>
          </p>
        </div>
        <div class="collection-card__actions">
          <RouterLink class="link-button" :to="`/collections/${collection.id}`">打开</RouterLink>
          <AppButton
            v-if="pendingDelete !== collection.id"
            variant="quiet"
            size="sm"
            @click="remove(collection.id)"
          >
            删除
          </AppButton>
          <template v-else>
            <AppButton variant="danger" size="sm" @click="remove(collection.id)">确认删除</AppButton>
            <AppButton variant="quiet" size="sm" @click="pendingDelete = ''">取消</AppButton>
          </template>
        </div>
      </article>
    </section>
  </div>
</template>

<style scoped>
.collections {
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
  margin: 0;
  font-size: 24px;
}

.page-head__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.form-grid__actions {
  display: flex;
  gap: 8px;
  align-items: center;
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

.collection-list {
  display: grid;
  gap: 12px;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
}

.collection-card {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: var(--surface);
}

.collection-card__name {
  margin: 0;
  font-size: 17px;
}

.collection-card__name a {
  color: var(--text);
  text-decoration: none;
}

.collection-card__name a:hover {
  color: var(--primary);
}

.collection-card__desc {
  margin: 8px 0 0;
  color: var(--muted);
  font-size: 13px;
  min-height: 18px;
}

.collection-card__meta {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  font-size: 12px;
  color: var(--muted);
}

.collection-card__meta code {
  padding: 2px 6px;
  border-radius: 6px;
  background: var(--surface-2);
  word-break: break-all;
}

.collection-card__actions {
  display: flex;
  gap: 8px;
  align-items: center;
}
</style>

//
// 【八、延伸：列表页与详情页的分工】
// 1. 列表页只做浏览与删除。
// 2. 新建后跳详情页继续加请求。
// 3. 详情页返回列表用 router.back 或链接。
// 4. 两个页面共用同一份 store 数据。
// 5. 列表页不做筛选时保持轻量，筛选交给练习。
//
// 【九、练习】
// 1. 按名称搜索。
// 2. 按请求数排序。
// 3. 空描述占位。
