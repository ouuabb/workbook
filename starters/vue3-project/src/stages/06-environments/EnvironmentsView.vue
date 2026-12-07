<script setup>
/**
 * 阶段 06-environments · 环境变量
 *
 * 本文件职责：环境页：环境切换、变量编辑、可写 computed。
 * 本阶段目标：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。
 * 关键知识点：Options Store、getters、可写 computed、跨组件共享
 * 阅读顺序：environments.js → EnvironmentsView.vue
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 *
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
const baseUrl = computed({
  get: () => active.value?.variables.baseUrl || '',
  // 计算属性的 setter 把“输入”翻译成 store 动作。
  set: (value) => {
    if (activeId.value) store.setVariable(activeId.value, 'baseUrl', value)
  },
})

function add() {
  const environment = store.addEnvironment(newName.value.trim() || '新环境')
  newName.value = ''
  toast.show(`已创建环境：${environment.name}`)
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
