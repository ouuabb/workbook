/**
 * 本文件教什么：
 *   1. 用 Pinia 管理「一组环境 + 一个激活项」这种主从结构，并用 computed 派生当前变量表。
 *   2. 环境变量的替换入口（interpolate）如何与 api/http.js 的纯函数配合。
 *   3. 列表里的互斥状态（只能有一个 active）怎么在 store 里一次性对齐，避免视图层各改一半。
 * API / 语法最小用法：
 *   ```js
 *   const env = useEnvironmentsStore()
 *   env.setActive(id)                 // 切换激活环境
 *   env.interpolate('{{BASE_URL}}/x') // 用当前环境变量替换
 *   ```
 * 在数据流里起什么作用：
 *   环境是「一次点击影响所有请求」的全局开关：
 *   EnvironmentsView 改这里 → RequestDetailView / Dashboard 的 URL 预览与真正发送
 *   都通过 `variables` 读当前激活变量，所以切换环境后同一个 `{{BASE_URL}}` 请求会换主机。
 *   持久化插件把 `{ list, activeId }` 写进 `vue3-console:environments`。
 * 常见错误：
 *   1. 只改 `activeId` 不同步每个环境的 `active` 字段 → 快照与界面显示的激活项不一致。
 *   2. 删除当前激活环境后没有重新指定 → `active` 变 null，变量替换全部失效。
 *   3. 把变量表缓存成普通对象 → 编辑变量后请求预览不更新；这里用 computed 每次读取最新值。
 *   4. 变量名写成 `{{base_url}}` 却按 `BASE_URL` 查 → 匹配区分大小写，规范是统一大写。
 * 相关文件：
 *   src/data/seed.js（两个种子环境）、src/api/http.js（interpolateVariables）、
 *   src/views/EnvironmentsView.vue（编辑界面）、src/composables/useRequestRunner.js（消费）。
 * 阅读顺序：
 *   stores/index.js → stores/settings.js → stores/collections.js → stores/environments.js
 *   → stores/history.js。
 */
// ────────────────────────────────────────────────────────────
// 环境 store 补充说明
// 1. list 是环境数组，每项含 id/name/variables。
// 2. activeId 指向当前环境，active 与 variables 都是派生值。
// 3. setActive 只改指针，不做数据迁移。
// 4. interpolate 做一次变量替换，不递归。
// 5. 删除环境时保证至少剩下一个。
// ────────────────────────────────────────────────────────────

import { computed, reactive, ref } from 'vue'
import { defineStore } from 'pinia'

import { createKV, createSeedEnvironments } from '@/data/seed'
import { uid } from '@/utils/id'
import { interpolateVariables } from '@/api/http'

export const useEnvironmentsStore = defineStore('environments', () => {
  // 环境列表本身用 reactive：它是一个固定形状的对象数组，深层字段（variables）都会被代理。
  const list = reactive(createSeedEnvironments())

  // activeId 是基本类型，必须用 ref；它与 list 里的 active 字段是一对「同一事实的两种表示」。
  const activeId = ref(list.find((env) => env.active)?.id ?? list[0]?.id ?? '')

  // 派生：当前激活环境。找不到时返回 null，调用方要自己兜底（不能假设一定有环境）。
  const active = computed(() => list.find((env) => env.id === activeId.value) ?? null)

  // 派生：当前激活环境的变量行。为空时给空数组，避免模板 v-for 拿到 undefined。
  const variables = computed(() => active.value?.variables ?? [])

// TODO [阶段 7 · 环境变量] @todo VUE3-2.1.5
// 目标：切换激活环境——同时改 activeId 与每个环境的 active 标记，让两份表示始终一致
// 输入：id（目标环境 id）
// 输出：activeId.value = id；list 里只有该项 active 为 true；id 不存在时不改任何东西
// 验收：环境页点「激活」后徽标移动、刷新后仍是它；URL 里的 {{BASE_URL}} 换成新环境的值
// 提示：两个表示必须一起改，否则持久化快照会记下「activeId 是 A、active 标记在 B」的矛盾状态
// 占位实现：空动作，点激活没反应（页面仍可打开）。
  function setActive(id) {
    void id
  }

  /**
   * 新增环境。变量表默认给一行 BASE_URL，符合本项目的约定。
   * @param {string} name
   * @returns {object} 新建的环境
   */
  function addEnvironment(name = '新环境') {
    const next = {
      id: uid('env'),
      name: String(name).trim() || '新环境',
      active: false,
      variables: [createKV('BASE_URL', '')],
    }
    list.push(next)
    return next
  }

  /**
   * 重命名环境。
   * @param {string} id
   * @param {string} name
   */
  function renameEnvironment(id, name) {
    const env = list.find((item) => item.id === id)
    if (!env) return
    env.name = String(name ?? '').trim() || env.name
  }

  /**
   * 删除环境。
   * 约束：至少保留一个环境，否则变量替换没有来源，体验会彻底坏掉。
   * 若删的是激活环境，自动激活列表里的第一个。
   * @param {string} id
   * @returns {boolean}
   */
  function removeEnvironment(id) {
    if (list.length <= 1) return false
    const index = list.findIndex((item) => item.id === id)
    if (index < 0) return false
    const wasActive = list[index].id === activeId.value
    list.splice(index, 1)
    if (wasActive) setActive(list[0].id)
    return true
  }

  /**
   * 整体替换某个环境的变量表（KeyValueEditor 的 v-model 交回来的新数组）。
   * 用属性赋值而不是替换整个环境对象，代理入口保持不变。
   * @param {string} envId
   * @param {Array} rows
   */
  function setVariables(envId, rows) {
    const env = list.find((item) => item.id === envId)
    if (!env) return
    env.variables = Array.isArray(rows) ? rows : []
  }

  /**
   * 用当前激活环境的变量替换文本里的 `{{NAME}}`。
   * 为什么要包一层而不是让视图直接 import api 里的函数：视图不必知道变量数组从哪来。
   * @param {string} text
   * @returns {string}
   */
  function interpolate(text) {
    return interpolateVariables(text, variables.value)
  }

  /**
   * 调试辅助：当前环境变量是否是空表。
   * URL 预览里用它提示「还没有任何变量，{{BASE_URL}} 不会被替换」。
   * @returns {boolean}
   */
  function hasNoVariables() {
    return variables.value.filter((row) => row.enabled !== false && row.key).length === 0
  }

// TODO [阶段 2 · 状态与持久化] @todo VUE3-2.2.1
// 目标：把 localStorage 里的环境快照恢复成 list 与 activeId（就地替换，不换数组对象）
// 输入：snapshot（{ list, activeId }，可能缺 activeId、可能为空）
// 输出：list 内容被替换、activeId 指向「快照里 active 的/第一个」环境；空快照直接忽略
// 验收：刷新后环境列表与激活项都还在；导入缺少 activeId 的快照时按 active 标记推断；导入空 list 时保留种子
// 提示：list 用 splice(0, list.length, ...rows) 就地替换；activeId 是 ref，要写 .value
//
// 占位实现：什么都不恢复（刷新后回到种子环境，页面正常打开）。
  function hydrate(snapshot) {
    void snapshot
  }

  return {
    list,
    activeId,
    active,
    variables,
    setActive,
    addEnvironment,
    renameEnvironment,
    removeEnvironment,
    setVariables,
    interpolate,
    hasNoVariables,
    hydrate,
  }
})
