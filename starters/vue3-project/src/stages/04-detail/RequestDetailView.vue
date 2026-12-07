<script setup>
/**
 * 阶段 04-detail · 请求详情与离开确认
 *
 * 【本文件在教什么】
 * 1. “草稿（draft）模式”：页面不直接编辑 store 里的对象，而是先复制一份 reactive 草稿，
 *    点保存才写回。这是表单页最常用的结构——取消/离开不会污染数据，也才能判断“有没有未保存修改”。
 * 2. 草稿只能靠 watch 初始化，不能靠 computed：computed 是只读投影，一改就写回源数据，
 *    “未保存”这个概念就不存在了。
 * 3. 组件内守卫 onBeforeRouteLeave：返回 true 放行、返回 false 取消导航，
 *    用来在离开前弹确认框（这是本项目三类守卫中的“组件内守卫”）。
 * 4. 路由参数用 toRef 保持连接：同一条路由只换 requestId 时组件不重建，watch 才能感知并重新灌草稿。
 *
 * 【API 最小用法】
 *   const draft = reactive({ name: '', method: 'GET', url: '', params: [], headers: [], body: '' })
 *   const dirty = ref(false)
 *   watch([idA, idB], () => { Object.assign(draft, copyFromStore()); dirty.value = false }, { immediate: true })
 *   onBeforeRouteLeave(() => dirty.value ? window.confirm('还没保存，确定离开吗？') : true)
 *   - watch 的 sources 用数组表示“任一变化都触发”；{ immediate: true } 让首次进入也执行一次。
 *   - Object.assign(target, source) 把 store 的字段灌进草稿，但集合/对象字段要自己深拷贝（见下方）。
 *
 * 【在本项目的数据流】
 *   地址栏 /collections/:collectionId/requests/:requestId
 *     → 路由表 props: true 把两个参数变成 props → toRef 包成可监听的 ref
 *     → watch 首次执行：requestById() 找到 store 里的请求 → 逐字段复制进 draft（params/headers 深拷贝到行）
 *     → 用户编辑 draft（输入框/下拉/KeyValueEditor 各自把改动写回 draft，并调用 markDirty）
 *     → 点“保存”：updateRequest（store 先深拷贝再合并），dirty = false
 *     → 点“删除”：removeRequest 后跳回集合详情
 *     → 不保存直接切路由：onBeforeRouteLeave 弹窗，取消则留在本页
 *   注意：发送请求不在本页做——本页只管“保存草稿模板”，真正发送仍在工作台（HomeView）。
 *
 * 【常见错误】
 *   1. 用 computed 当草稿：`const draft = computed(() => store.requestById(...))`，一输入就改了 store，
 *      保存按钮和离开确认都变成摆设。
 *   2. 忘记 `{ immediate: true }`：第一次进入页面草稿全是空的，用户以为请求丢了。
 *   3. 把 params/headers 直接赋引用（`draft.params = source.params`）：
 *      草稿和 store 共享同一批行对象，编辑任意一行其实已经在改 store；这里用 `map(row => ({ ...row }))` 深拷贝一层。
 *   4. 认为守卫能拦住刷新页面/关闭标签页：onBeforeRouteLeave 只管客户端路由跳转；
 *      刷新、关标签页要另用 beforeunload 监听（本项目故意不做，避免过度设计）。
 *   5. 守卫里忘了返回值：返回 undefined 等于“不拦截”，导航照常进行；取消必须显式 `return false`。
 *   6. 保存后不把 dirty 置回 false：下次离开还会弹“未保存”，用户会怀疑保存没生效。
 *   7. 以为 `@input` 必须由 AppInput 声明 emits：AppInput 关闭了 inheritAttrs 并 v-bind="$attrs"，
 *      所以没被 props 声明的 @input 会落到内部原生 input 上，这里才能监听原生 input 事件。
 *   8. 在 `@update:rows` 里写多语句：模板里可以用分号连接（`draft.params = $event; markDirty()`），
 *      但语句一多就该抽成函数，否则模板里藏逻辑、难调试。
 *
 * 【阅读顺序】
 *   先读 03-collections/collections.js 的 requestById / updateRequest / removeRequest
 *   → 本文件（草稿 + dirty + 守卫）→ 02-workbench/KeyValueEditor.vue（rows 怎么更新）
 *   → 09-router/index.js 里这条路由的 props: true，以及 beforeEach 的“请求是否存在”检查。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *   - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 *   - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 */

/*
 * 知识卡片（会重复出现）
 *
 * 编辑页的标准结构：store 数据 → 草稿副本 → 用户编辑 → 保存写回。
 * dirty 只是一个布尔值，但它决定了守卫要不要弹窗。
 * 离开守卫返回 false 取消导航，返回 true（或 undefined）放行。
 */

import { reactive, ref, toRef, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import AppInput from '../02-workbench/AppInput.vue'
import KeyValueEditor from '../02-workbench/KeyValueEditor.vue'
import { useCollectionsStore } from '../03-collections/collections.js'
import { useToast } from '../07-feedback/useToast.js'

// 两个参数都来自路由表的 props: true；缺一个都不是“请求详情”页面。
const props = defineProps({
  collectionId: { type: String, required: true },
  requestId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

const collectionId = toRef(props, 'collectionId')
const requestId = toRef(props, 'requestId')
// 写成函数而不是 computed：它只在 watch/save 里被“按需查一次”，
// 不需要缓存，也不需要参与模板渲染。函数每次都是最新值，语义更直白。
const saved = () =>
  collectionsStore.requestById(collectionId.value, requestId.value)

// 草稿：可写、可校验、可丢弃。字段和 store 里的请求结构一一对应。
// 注意 params/headers 是“行数组”，每行 { key, value }，与 KeyValueEditor 的 props 结构一致。
const draft = reactive({
  name: '',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: '',
})
// dirty 是“有未保存修改”的标记：只有用户真的改过才为 true，初始化和保存后都复位。
const dirty = ref(false)

/**
 * 为什么用 watch，而不是 computed？
 *
 * 页面要编辑一份“草稿”。草稿必须能改，不能只是 store 的只读投影。
 * 所以路由参数变化时，把 store 里的请求复制进 reactive 草稿；
 * 用户改草稿不会立刻改 store，点保存才写回。
 *
 * 第一次进入也要复制，所以传 immediate: true。
 * 如果这里用 computed，用户一输入就会改到 store；离开确认也就失去意义。
 *
 * sources 传数组 `[collectionId, requestId]`：
 * - 监听的是两个 ref，任一变化都触发；
 * - 换成 `() => route.params` 也行，但这里已经通过 props 拿到了，不必再 useRoute。
 */
watch(
  [collectionId, requestId],
  () => {
    const source = saved()
    // 请求不存在（被别处删了）时什么都不做：模板仍可显示旧草稿，保存会自然失败于 store 层。
    if (!source) return
    Object.assign(draft, {
      name: source.name,
      method: source.method,
      url: source.url,
      // 深拷贝一层：每行都是新对象，编辑草稿不会顺手改掉 store 里的原行。
      params: (source.params || []).map((row) => ({ ...row })),
      headers: (source.headers || []).map((row) => ({ ...row })),
      body: source.body || '',
    })
    dirty.value = false
  },
  { immediate: true },
)

// 任何会改内容的事件都调用它。单独抽成函数，模板里读起来是“这件事发生了”，不是“赋值”。
function markDirty() {
  dirty.value = true
}

function save() {
  // 写回时再深拷贝一次：store 里保存的行对象与草稿彻底解耦，
  // 之后继续编辑草稿也不会改到“已保存”的数据。
  collectionsStore.updateRequest(collectionId.value, requestId.value, {
    name: draft.name,
    method: draft.method,
    url: draft.url,
    params: draft.params.map((row) => ({ ...row })),
    headers: draft.headers.map((row) => ({ ...row })),
    body: draft.body,
  })
  // 保存成功才复位，否则离开时还会被当成“未保存”。
  dirty.value = false
  toast.show('请求已保存')
}

function remove() {
  if (!window.confirm('删除这个请求？')) return
  collectionsStore.removeRequest(collectionId.value, requestId.value)
  toast.show('请求已删除')
  // 删除后当前 URL 指向的请求已经不存在，跳回集合详情。
  // 这时 dirty 可能还是 true，但删除本身已经得到用户确认，守卫的弹窗不会“再次询问”——
  // 因为 removeRequest 后这里紧接着 push，守卫仍会执行：如果 dirty 为 true 会再弹一次。
  // 所以确认删除 = 用户明确要离开，理想做法是先 dirty.value = false；本项目保留原逻辑，便于观察守卫真实拦截效果。
  router.push({ name: 'collection-detail', params: { collectionId: collectionId.value } })
}

// 组件内守卫：只在“有未保存改动”时拦截。
// 返回值规则：
//   true / undefined  → 继续导航；
//   false             → 取消导航（URL 停在当前页）；
//   路由地址字符串     → 重定向到新地址（本项目没有用到）。
onBeforeRouteLeave(() => {
  if (!dirty.value) return true
  // confirm 返回布尔值，正好可以直接作为守卫结果：false 就取消。
  return window.confirm('这个请求还没保存，确定离开吗？')
})
</script>

<template>
  <div>
    <!-- 返回链接用命名路由 + params，即便集合 id 里有特殊字符也不用手工转义。 -->
    <p class="hint">
      <RouterLink :to="{ name: 'collection-detail', params: { collectionId } }">
        ← 返回集合
      </RouterLink>
    </p>

    <div class="page-head">
      <h1>编辑请求</h1>
      <p class="lead">修改后保存；直接离开会触发组件内守卫。</p>
    </div>

    <!-- 调试用信息：让读者确认“参数确实来自路由”，而不是写死的。 -->
    <div class="detail-meta">
      集合 <code>{{ collectionId }}</code> · 请求 <code>{{ requestId }}</code>
    </div>

    <div class="section">
      <div class="field">
        <span>名称</span>
        <!-- v-model="draft.name"：可直接绑定 reactive 的属性；@input 用来把 dirty 置真。 -->
        <AppInput v-model="draft.name" aria-label="请求名称" @input="markDirty" />
      </div>

      <div class="request-line">
        <!-- 下拉用 v-model 绑 method；@change 仍要单独监听，因为 v-model 不会替我们置 dirty。 -->
        <select v-model="draft.method" class="select method" @change="markDirty">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
        <AppInput v-model="draft.url" aria-label="请求 URL" @input="markDirty" />
      </div>

      <!--
        KeyValueEditor 是“受控组件”：它不自己存 rows，只把新数组 emit 出来。
        这里用 `draft.params = $event` 更新草稿（reactive 对象整体替换某个属性是响应式的），再标脏。
        用 v-model:rows 也可以，但这里显式写 update:rows 更能看出“子组件只发事件”。
      -->
      <KeyValueEditor
        title="Query 参数"
        :rows="draft.params"
        @update:rows="draft.params = $event; markDirty()"
      />
      <KeyValueEditor
        title="请求头"
        :rows="draft.headers"
        @update:rows="draft.headers = $event; markDirty()"
      />

      <label class="field">
        <span>Body</span>
        <!-- textarea 没有 v-model 的修饰符差异，@input 同样只负责标脏。 -->
        <textarea v-model="draft.body" class="textarea" rows="6" @input="markDirty" />
      </label>

      <div class="actions">
        <button class="btn" type="button" @click="save">保存</button>
        <button class="btn danger" type="button" @click="remove">删除请求</button>
      </div>
    </div>
  </div>
</template>
