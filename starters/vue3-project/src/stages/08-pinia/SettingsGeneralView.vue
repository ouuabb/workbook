<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. provide / inject 的“消费端”：`inject('appSettings', null)` 取 App.vue 提供的设置对象。
 *    第二个参数 null 是兜底：万一没有祖先 provide（比如单独挂载本页），也不会抛错。
 * 2. 一个容易被忽略的事实：本页同时用 `useSettingsStore()` 和 inject 拿设置，两者指向**同一个 store 实例**
 *    （Pinia 在同一 app 里按 id 缓存 store）。inject 在这里是“跨层传依赖”的教学演示；
 *    真实项目里直接 useSettingsStore 更直接，provide/inject 更适合传“非 store 的服务/配置”。
 * 3. `$patch` 与 action 的分工：用户输入走 action（带范围校验），恢复默认走 `$patch`（值已知合法）。
 * 4. `v-model.number` 与 `@change` 配合：v-model 负责写值，@change 在“失焦/回车”时再触发 action 做夹取。
 *
 * 【API 最小用法】
 *   const settings = useSettingsStore()
 *   const { compact, timeout } = storeToRefs(settings)   // 解构 state 必须 storeToRefs
 *   const appSettings = inject('appSettings', null)       // 取祖先 provide 的值
 *   <input v-model="compact" type="checkbox" />           // 直接写 store 的 compact
 *   <input v-model.number="timeout" @change="settings.setTimeout(timeout.value)" />
 *   settings.$patch({ compact: false, timeout: 10000 })   // 一次改多个字段
 *
 * 【在本项目的数据流】
 *   App.vue：`provide('appSettings', settings)`（settings 就是 settings store）
 *     → 本页 inject 拿到同一个对象 → 模板里 `appSettings?.compact` 显示当前值
 *     → 勾选紧凑模式：storeToRefs 得到的 compact ref 被 v-model 写入 → settings.compact 变化
 *       → ResponsePanel inject 到同一个对象 → `.compact` 类生效
 *       → pinia.js 的 $subscribe 把新值写进 localStorage
 *   超时输入：v-model.number 先把输入写进 timeout → 失焦时 @change 调 setTimeout 夹到 1000–60000
 *   恢复默认：`$patch({ compact: false, timeout: 10000 })` → 与 settings.reset() 等价
 *   → 页面底部渲染 OptionsApiLab（Options API 写法对照）
 *
 * 【常见错误】
 *   1. `const { compact } = settings`：解构普通对象，勾选框不会更新；用 storeToRefs 或直接 `settings.compact`。
 *   2. `inject('appSettings')` 不写第二个参数：没有 provide 时返回 undefined，模板里 `appSettings?.compact` 虽安全，
 *      但一旦写成 `appSettings.compact` 就会崩。本文件显式传 null，意图更清楚。
 *   3. v-model 后**只**靠 @input 做校验：每敲一个字符就夹一次，体验很差（比如删空再输入 10000 会被打断）；
 *      这里用 @change（失焦/回车后才夹取）。
 *   4. 期望 @change 校验能“立刻”生效：`v-model.number` 已经先把非法值写进 store 了（例如 99），
 *      @change 只是事后修正；若要求“输入时就不能非法”，应改用只读输入 + 显式提交按钮。
 *   5. 以为 `@change="settings.setTimeout(timeout.value)"` 里的 timeout 是普通数字：它是 storeToRefs 出来的 ref，
 *      所以必须读 `.value`。
 *   6. 用 `settings.compact = !settings.compact` 直接改还用 $patch 混着来：两条路都能改 state，
 *      但会让“哪里有校验”变得难以追踪；本项目约定用户输入走 action、批量重置走 $patch。
 *   7. `$patch` 传对象时对嵌套对象是逐层合并：如果将来 state 里出现嵌套对象，“恢复默认”要写全字段或清空重建。
 *   8. 忘记 storeToRefs 只解构 state/getter，把 action 也解构出来：action 解构后虽然还能调用，但丢失 this 绑定风险，
 *      推荐直接从 store 上调用。
 *
 * 【阅读顺序】
 *   本文件之前先读 01-shell/App.vue 的 provide（值从哪来）→ pinia.js（持久化时机）
 *   → settings.js（字段与 action）→ 本文件 → SettingsDataView.vue（数据清理）
 *   → OptionsApiLab.vue（同一份数据的 Options API 写法对照）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 *   - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)
 */

import { inject } from 'vue'
import { storeToRefs } from 'pinia'
import OptionsApiLab from './OptionsApiLab.vue'
import { useSettingsStore } from './settings.js'

const settings = useSettingsStore()
// storeToRefs：把 state（compact / timeout）转成 ref，这样模板里的 v-model 才能正常读写。
const { compact, timeout } = storeToRefs(settings)

// 这个页面是 App 的子组件，能直接拿到 App provide 的对象。
// 第二个参数 null：没有祖先 provide 时也不报错（本页单独挂载/测试时很有用）。
const appSettings = inject('appSettings', null)
</script>

<template>
  <div class="section">
    <div class="section-head">
      <h2>显示</h2>
    </div>

    <!-- 勾选即写 store：v-model 作用在 storeToRefs 得到的 ref 上，等价于 settings.compact = $event. -->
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
      <!-- v-model.number：把输入转成数字再写进 timeout；min/max/step 只是浏览器提示，不阻止手动输入超范围的值。 -->
      <!-- @change 在失焦或回车时触发，此时再交给 action 夹取范围，避免边输入边被改写。 -->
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
    <!-- 一次性重置两个字段：$patch 的典型用法。settings.js 里的 reset() 做的是同一件事。 -->
    <button class="btn secondary" type="button" @click="settings.$patch({ compact: false, timeout: 10000 })">
      恢复默认
    </button>
  </div>

  <!-- Options API 对照实验：用 $refs 调子组件方法、用 $parent 读父组件 data。 -->
  <OptionsApiLab />
</template>
