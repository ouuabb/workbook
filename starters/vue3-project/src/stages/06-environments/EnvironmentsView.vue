<script setup>
/**
 * 阶段 06-environments · 环境变量
 *
 * 【本文件在教什么】
 * 本阶段的核心只有一个：可写 computed。
 * 普通 computed 只有 get，只能读；给它加一个 set，就能把 v-model 直接绑上去：
 * 读的时候从 store 派生，写的时候调用 store 的 action。
 * 这样组件里没有第二份“本地副本”，store 始终是唯一数据源。
 *
 * 【API 最小用法】
 *   const baseUrl = computed({
 *     get: () => active.value?.variables.baseUrl || '',
 *     set: (value) => store.setVariable(activeId.value, 'baseUrl', value),
 *   })
 *   <AppInput v-model="baseUrl" />   // 组件 v-model 展开为 :model-value + @update:model-value
 *
 *   只读 computed 上加 set，就是“双向 computed”；只有 get 的 computed 被赋值会在开发环境报警告。
 *
 * 【在本项目的数据流】
 *   select（当前环境）→ v-model="activeId"（storeToRefs 出来的 ref）→ 写回 store.activeId
 *   AppInput（baseUrl）→ v-model="baseUrl"（可写 computed）
 *     → 读：get 从 store 里取当前环境的 baseUrl
 *     → 写：set 调 store.setVariable(activeId, 'baseUrl', 新值)
 *   工作台 HomeView 的 resolvedUrl 依赖 store.activeEnvironment.variables
 *     → 改完 baseUrl 回到工作台，`{{baseUrl}}/posts` 立刻变成新域名，不需要任何“同步”代码
 *   添加环境 → addEnvironment() → store 里 push 并切到新环境 → select 的选项和当前值自动更新
 *
 * 【常见错误】
 *   1. 只读 computed 直接 v-model：`<AppInput v-model="baseUrl" />` 会在输入时警告“Write operation failed”，
 *      因为 computed 没有 setter。要么加 setter（本文件），要么改成 :model-value + @update。
 *   2. 在 setter 里再写 `active.value.variables.baseUrl = value`：绕过了 store 的 action，
 *      虽然也能改，但校验和将来要加的逻辑都会漏掉；本项目坚持 setter 只调用 action。
 *   3. `const { items, activeId } = store`：state 被解构出来是普通值，切换环境后下拉框不更新；
 *      必须 storeToRefs。
 *   4. get 里不写 `|| ''`：active 可能短暂为 undefined（例如恢复数据时 activeId 对不上），
 *      AppInput 收到 undefined 会变成非受控输入。
 *   5. 以为 v-model 在 select 上需要 `:value` 是对象：这里 value 是字符串 id，所以能直接比较；
 *      如果绑对象，切换后比较的是引用，选中会失效。
 *   6. 新增环境后不 trim：`newName.value.trim() || '新环境'` 保证名字不会是空白串。
 *   7. 在模板里调 `JSON.stringify(active.variables)` 以为会缓存：模板表达式每次重渲染都会执行；
 *      小对象无所谓，大计算应该放进 computed。
 *
 * 【阅读顺序】
 *   本阶段 README → environments.js（数据在哪）→ 本文件（怎么改）
 *   → 02-workbench/HomeView.vue 的 variables / resolvedUrl（改完在哪生效）
 *   → 08-settings/SettingsGeneralView.vue 的 inject（另一种跨组件读设置的方式）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *   - [Pinia 官方文档：Getters](https://pinia.vuejs.org/core-concepts/getters.html)
 */

import { computed, ref } from 'vue'
import { storeToRefs } from 'pinia'
import AppInput from '../02-workbench/AppInput.vue'
import { useEnvironmentsStore } from './environments.js'
import { useToast } from '../07-feedback/useToast.js'

const store = useEnvironmentsStore()
const toast = useToast()
// items、activeId 是 state：storeToRefs 之后解构仍然响应式。
// 如果不解构，直接写 store.activeId 也可以；解构的好处是模板里少写一层 store。
const { items, activeId } = storeToRefs(store)
const newName = ref('')

// 这里用 computed 从“列表 + 当前 id”算出当前环境。
// 注意：store 里已经有同名的 getter（store.activeEnvironment），两种写法都可以；
// 组件里写一份的好处是能直接看到“它是派生的”，不必回到 store 文件。
const active = computed(() => items.value.find((item) => item.id === activeId.value))
// 可写 computed：get 负责把 store 数据变成输入框的值，set 负责把输入翻译成 action。
// 这就是“v-model 绑定 store”的标准做法：组件不保存副本，store 是唯一数据源。
const baseUrl = computed({
  get: () => active.value?.variables.baseUrl || '',
  // 计算属性的 setter 把“输入”翻译成 store 动作。
  // 先判 activeId：极端情况下没有选中环境时，setVariable 找不到目标，直接跳过更安全。
  set: (value) => {
    if (activeId.value) store.setVariable(activeId.value, 'baseUrl', value)
  },
})

function add() {
  // trim 后为空就退回默认名；addEnvironment 会返回新环境，拿它的 name 做提示。
  const environment = store.addEnvironment(newName.value.trim() || '新环境')
  newName.value = ''
  toast.show(`已创建环境：${environment.name}`)
}
</script>

<template>
  <div class="page-head">
    <h1>环境变量</h1>
    <!-- v-pre 让这段 {{baseUrl}} 保持原样：它是给用户看的占位符示例，不是要插值。
         不加 v-pre 的话，Vue 会去找 baseUrl 变量，结果渲染成空白。 -->
    <p class="lead">请求 URL 里的 <code v-pre>{{baseUrl}}</code> 会在发送前替换成这里配置的值。</p>
  </div>

  <div class="toolbar">
    <label>
      当前环境
      <!-- v-model 直接写 activeId：选中项来自 v-for 的 items，所以一定是合法 id；
           注意这样绕过了 store.setActive 的校验——如果选项可能来自外部数据，应该用 @change 调 setActive。 -->
      <select v-model="activeId" class="select">
        <option v-for="item in items" :key="item.id" :value="item.id">{{ item.name }}</option>
      </select>
    </label>
    <span class="hint">只存在浏览器本地，不会上传。</span>
  </div>

  <!-- active 可能为 undefined；有环境才渲染编辑区，避免对 undefined 取 .variables 报错。 -->
  <div v-if="active" class="section">
    <div class="section-head">
      <h2>{{ active.name }}</h2>
    </div>

    <label class="field">
      <span>baseUrl</span>
      <!-- v-model 绑在可写 computed 上：读走 get，写走 set → store.setVariable。 -->
      <AppInput v-model="baseUrl" aria-label="baseUrl" />
    </label>

    <p class="hint">
      <!-- 用来确认“变量字典”里到底有哪些 key；改 baseUrl 时这里会实时变化。 -->
      当前变量：<code>{{ JSON.stringify(active.variables) }}</code>
    </p>
  </div>

  <!-- @submit.prevent：阻止表单默认刷新页面，再调用 add。 -->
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
