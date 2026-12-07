<script setup>
/**
 * 阶段 04-detail · 请求详情与离开确认
 *
 * 本文件职责：请求详情：从路由取 id，编辑草稿，保存或删除；离开时确认未保存。
 * 本阶段目标：编辑已有请求，并处理“有未保存修改时离开”的组件内守卫。
 * 关键知识点：toRef 路由参数、reactive 草稿、watch、onBeforeRouteLeave、props / emits
 * 阅读顺序：RequestDetailView.vue
 *
 * 练习版：模板、props、草稿结构、dirty 标记和守卫骨架已给好；加载/保存/删除/守卫判断留成 TODO。
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * toRef 把 props 的一个属性转成 ref，同时保持连接。
 * watch 适合“路由参数变了，重新复制草稿”这种副作用。
 * 编辑草稿和持久化数据分开：用户改草稿，点保存才写回 store。
 * onBeforeRouteLeave 返回 false 会取消导航。
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 04（输入 / 输出 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：区分“store 里的已保存数据”和“页面上的可编辑草稿”，以及离开前的确认。
 *
 * 本页输入：props.collectionId、props.requestId（路由 props:true 传入）。
 * 本页输出：草稿 draft（可改）、dirty 标记、保存/删除后的 store 变化与跳转。
 *
 * 已给好的结构（读，不要重写）：
 *   - defineProps 两个 required 字符串；
 *   - toRef 得到的 collectionId / requestId；
 *   - saved()：按 id 从 store 取当前请求（只读，不复制）；
 *   - draft 的 reactive 字段、dirty 的 ref；
 *   - 模板里所有 @input / @change 都已经在调 markDirty()。
 *
 * 你要补的 4 个位置：
 *   1. watch([collectionId, requestId], ...) 的回调：
 *        const source = saved(); if (!source) return;
 *        Object.assign(draft, { name, method, url, params/headers 逐行浅拷贝, body });
 *        dirty.value = false;
 *      并确认 watch 的第三个参数是 { immediate: true }（首次进入也要复制）。
 *   2. save()：把 draft 的普通字段（params/headers 要先 map 成新对象）传给
 *        collectionsStore.updateRequest(collectionId.value, requestId.value, {...})；
 *      然后 dirty.value = false + toast。
 *   3. remove()：confirm → removeRequest(...) → toast →
 *        router.push({ name: 'collection-detail', params: { collectionId } })。
 *   4. onBeforeRouteLeave 的返回值：dirty 为 false 时返回 true；
 *      否则返回 window.confirm('这个请求还没保存，确定离开吗？') 的布尔值。
 *
 * 验收：
 *   - 首次进入，表单被 store 数据填满；此时点返回不弹确认；
 *   - 改任意字段后点返回，弹确认；取消则停在原页，确定才离开；
 *   - 保存后 dirty 清空，再返回不弹确认；刷新后修改仍在（Pinia 持久化）；
 *   - 删除请求后回到集合详情，列表少一项。
 *
 * 常见错误：
 *   - 用 computed 直接编辑 store，一输入就写库，“未保存确认”永远不触发；
 *   - watch 忘了 immediate，首次进入草稿是空的；
 *   - 保存时把 draft 的 Proxy 直接塞进 store/localStorage（先展开成普通对象）；
 *   - 守卫返回 undefined 以为“拦住了”；undefined 实际是放行，要拦必须 return false。
 *
 * 参考版：starters/vue3-project/src/stages/04-detail/RequestDetailView.vue
 * ────────────────────────────────────────────────────────────
 */

import { reactive, ref, toRef, watch } from 'vue'
import { onBeforeRouteLeave, RouterLink, useRouter } from 'vue-router'
import AppInput from '../02-workbench/AppInput.vue'
import KeyValueEditor from '../02-workbench/KeyValueEditor.vue'
import { useCollectionsStore } from '../03-collections/collections.js'
import { useToast } from '../07-feedback/useToast.js'

const props = defineProps({
  collectionId: { type: String, required: true },
  requestId: { type: String, required: true },
})

const collectionsStore = useCollectionsStore()
const router = useRouter()
const toast = useToast()

const collectionId = toRef(props, 'collectionId')
const requestId = toRef(props, 'requestId')
const saved = () =>
  collectionsStore.requestById(collectionId.value, requestId.value)

const draft = reactive({
  name: '',
  method: 'GET',
  url: '',
  params: [],
  headers: [],
  body: '',
})
const dirty = ref(false)

// TODO 阶段 04：路由参数变化（含首次进入）时，把 store 数据复制进草稿。
// 输入：collectionId.value、requestId.value；输出：无返回值。
// 关键：params / headers 要逐行 { ...row } 复制，避免草稿和 store 共享同一对象。
watch(
  [collectionId, requestId],
  () => {
    // 在这里实现
  },
  // { immediate: true }, // ← 补完回调后确认这一行没被注释掉
)

function markDirty() {
  dirty.value = true
}

// TODO 阶段 04：保存草稿。
// 输入：无；输出：无返回值。
function save() {
  // 在这里实现
}

// TODO 阶段 04：删除请求。
// 输入：无；输出：无返回值。
function remove() {
  // 在这里实现
}

// TODO 阶段 04：离开确认。
// 返回 true / undefined 放行；返回 false 取消导航；返回路由地址则重定向。
onBeforeRouteLeave(() => {
  // return !dirty.value ? true : window.confirm('这个请求还没保存，确定离开吗？')
  return true
})
</script>

<template>
  <div>
    <p class="hint">
      <RouterLink :to="{ name: 'collection-detail', params: { collectionId } }">
        ← 返回集合
      </RouterLink>
    </p>

    <div class="page-head">
      <h1>编辑请求</h1>
      <p class="lead">修改后保存；直接离开会触发组件内守卫。</p>
    </div>

    <div class="detail-meta">
      集合 <code>{{ collectionId }}</code> · 请求 <code>{{ requestId }}</code>
      <span v-if="dirty" class="hint"> · 有未保存修改</span>
    </div>

    <div class="section">
      <div class="field">
        <span>名称</span>
        <AppInput v-model="draft.name" aria-label="请求名称" @input="markDirty" />
      </div>

      <div class="request-line">
        <select v-model="draft.method" class="select method" @change="markDirty">
          <option v-for="item in ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']" :key="item" :value="item">
            {{ item }}
          </option>
        </select>
        <AppInput v-model="draft.url" aria-label="请求 URL" @input="markDirty" />
      </div>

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
        <textarea v-model="draft.body" class="textarea" rows="6" @input="markDirty" />
      </label>

      <div class="actions">
        <button class="btn" type="button" @click="save">保存</button>
        <button class="btn danger" type="button" @click="remove">删除请求</button>
      </div>
    </div>
  </div>
</template>
