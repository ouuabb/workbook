<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：通用设置：inject 设置、$patch 重置、Options API 对照入口。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

import { inject } from 'vue'
import { storeToRefs } from 'pinia'
import OptionsApiLab from './OptionsApiLab.vue'
import { useSettingsStore } from './settings.js'

const settings = useSettingsStore()
const { compact, timeout } = storeToRefs(settings)

// 这个页面是 App 的子组件，能直接拿到 App provide 的对象。
const appSettings = inject('appSettings', null)

/*
 * 练习指导 · 阶段 08（通用设置，已完成）
 *
 * 本文件练什么：同一份设置同时通过 Pinia 和 provide/inject 到达两个消费者。
 *   输入：settings store（compact / timeout）；inject('appSettings') 的兜底 null。
 *   输出：v-model 直接写 store 的 compact / timeout；按钮触发 $patch 恢复默认。
 *
 * 数据流（三条，都要能讲清）：
 *   1. 复选框 ↔ compact：storeToRefs 保持响应，勾选即写 store；
 *   2. 数字输入 ↔ timeout：v-model.number 写 ref，@change 再走 setTimeout 做 clamp；
 *   3. 紧凑模式 → ResponsePanel：App.vue provide 整个 store，ResponsePanel inject 读取。
 *
 * 验收：
 *   - 勾选紧凑模式，右侧响应区高度变化；刷新后保持（需 pinia.js 插件）；
 *   - 超时输入 500 → 1000，输入 999999 → 60000，输入非数字 → 10000；
 *   - 点“恢复默认”两个控件同时回默认；
 *   - 页面里显示的“当前 inject 到的值”随复选框变化。
 *
 * 常见错误：
 *   - 把 provide 的值解构成普通对象，失去响应性；
 *   - 在模板里写 timeout.value（模板已自动解包，.value 是 undefined）；
 *   - 直接 settings.$patch 时不写全字段，漏掉 timeout；
 *   - 用 inject('appSettings', { compact: false }) 后又修改它，误以为能改全局。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/SettingsGeneralView.vue
 * 本文件已完整；阶段 08 的练习在 settings.js 的 3 个 action 和 pinia.js 的持久化插件。
 */
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>显示</h2>
    </div>

    <label class="checkbox-row">
      <input v-model="compact" type="checkbox" />
      紧凑模式（收短响应区高度）
    </label>

    <p class="hint">
      这个开关通过 provide / inject 被 ResponsePanel 读取；同时也由 Pinia 持久化。
      当前 inject 到的值：{{ appSettings?.compact ? '紧凑' : '标准' }}。
    </p>
  </div>

  <div class="section">
    <div class="section-head">
      <h2>请求</h2>
    </div>
    <label class="field">
      <span>超时时间（毫秒，1000–60000）</span>
      <input
        v-model.number="timeout"
        class="input"
        type="number"
        min="1000"
        max="60000"
        step="1000"
        @change="settings.setTimeout(timeout.value)"
      />
    </label>
    <button class="btn secondary" type="button" @click="settings.$patch({ compact: false, timeout: 10000 })">
      恢复默认
    </button>
  </div>

  <OptionsApiLab />
</template>
