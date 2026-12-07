<script setup>
/**
 * 阶段 06-environments · 环境变量
 *
 * 本文件职责：环境页：环境切换、变量编辑、可写 computed。
 * 本阶段目标：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。
 * 关键知识点：Options Store、getters、可写 computed、跨组件共享
 * 阅读顺序：environments.js → EnvironmentsView.vue
 *
 * 练习版：环境切换和模板已给好；可写 computed 的 getter/setter 与新增环境留成 TODO。
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *
 */

/*
 * 知识卡片（会重复出现）
 *
 * computed 默认只读；传 { get, set } 才能被 v-model 写。
 * 可写 computed 不是“直接改派生值”，而是把写入翻译成一次 store action。
 * getter 里不要改状态；副作用放在 setter 或 action 里。
 */

/*
 * ────────────────────────────────────────────────────────────
 * 练习指导 · 阶段 06（输入 / 输出 / 验收 / 常见错误）
 * ────────────────────────────────────────────────────────────
 * 本页练什么：可写 computed 作为“输入框 ↔ Pinia”的适配层，以及环境变量为何能跨页生效。
 *
 * 本页输入：items、activeId（storeToRefs 出来的 ref）；newName。
 * 本页输出：当前环境的 baseUrl 变量、新增环境、切换 activeId。
 *
 * 已给好的结构：
 *   - store / storeToRefs / newName；
 *   - active = computed(() => items.value.find(item => item.id === activeId.value))；
 *   - 模板里的 select（直接 v-model="activeId"）和 AppInput。
 *
 * 你要补的 2 个位置：
 *   1. baseUrl 的可写 computed：
 *        get：active.value?.variables.baseUrl || ''
 *        set：activeId 存在时调用 store.setVariable(activeId.value, 'baseUrl', value)
 *      注意 setter 里不要直接改 active.value.variables，那样绕过 action。
 *   2. add()：store.addEnvironment(newName.value.trim() || '新环境')，
 *      清空输入并 toast（用返回对象的 name）。
 *
 * 验收：
 *   - 环境下拉切换后，baseUrl 输入框跟着变；
 *   - 改 baseUrl 后回到工作台，URL 里的 {{baseUrl}} 被替换成新值（需先完成阶段 02 的 resolvedUrl）；
 *   - 刷新页面，环境与变量仍在（阶段 09 的持久化插件生效后才成立）；
 *   - 添加环境后下拉多一项，可直接选中。
 *
 * 常见错误：
 *   - 只写 getter 不写 setter，v-model 报 “Write operation failed: computed value is readonly”；
 *   - 解构 store 时写成 const { items } = store，丢失响应（要用 storeToRefs）；
 *   - getter 返回 undefined 后继续 .baseUrl，控制台 TypeError；
 *   - 新增环境后没有选中它，用户以为没生效。
 *
 * 参考版：starters/vue3-project/src/stages/06-environments/EnvironmentsView.vue
 * ────────────────────────────────────────────────────────────
 */

import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AppInput from '../02-workbench/AppInput.vue'
import { useEnvironmentsStore } from './environments.js'
import { useToast } from '../07-feedback/useToast.js'

const store = useEnvironmentsStore()
const toast = useToast()
const { items, activeId } = storeToRefs(store)
const newName = ref('')

const active = computed(() => items.value.find((item) => item.id === activeId.value))

// TODO 阶段 06：可写 computed。
// get 输入：active.value；输出：string（没有环境时返回 ''）。
// set 输入：用户输入的 string；输出：无；应调用 store.setVariable(...) 而不是直接赋值。
const baseUrl = computed({
  get: () => '', // 换成 active.value?.variables.baseUrl || ''
  set: (value) => {
    // 在这里调用 store.setVariable(...)
  },
})

// TODO 阶段 06：新增环境。
// 输入：无；输出：无返回值。用 newName 的 trim 值，空则给默认名。
function add() {
  // 在这里实现
}
</script>

<template>
  <div class="page-head">
    <h1>环境变量</h1>
    <p class="lead">请求 URL 里的 <code v-pre>{{baseUrl}}</code> 会在发送前替换成这里配置的值。</p>
  </div>

  <div class="toolbar">
    <label>
      当前环境
      <select v-model="activeId" class="select">
        <option v-for="item in items" :key="item.id" :value="item.id">{{ item.name }}</option>
      </select>
    </label>
    <span class="hint">只存在浏览器本地，不会上传。</span>
  </div>

  <div v-if="active" class="section">
    <div class="section-head">
      <h2>{{ active.name }}</h2>
    </div>

    <label class="field">
      <span>baseUrl</span>
      <AppInput v-model="baseUrl" aria-label="baseUrl" />
    </label>

    <p class="hint">
      当前变量：<code>{{ JSON.stringify(active.variables) }}</code>
    </p>
  </div>

  <form class="section" @submit.prevent="add">
    <div class="section-head">
      <h2>添加环境</h2>
    </div>
    <div class="field">
      <span>名称</span>
      <AppInput v-model="newName" placeholder="例如：本地 Mock" aria-label="环境名称" />
    </div>
    <button class="btn" type="submit">添加环境</button>
  </form>
</template>
