/**
 * 本文件教什么：
 *   1. 种子数据（seed）应该写成工厂函数，而不是一个被到处引用的常量对象。
 *   2. 为什么必须是工厂：同一个对象被两个 store 或两次重置共享时，改一处会污染另一处。
 *   3. 数据模型长什么样：Collection / Request / KV / Environment / Settings 的字段形状，
 *      与规格第 1 节一一对应。
 * API / 语法最小用法：
 *   ```js
 *   import { createSeedCollections, createSeedEnvironments, createDefaultSettings } from '@/data/seed'
 *   const collections = createSeedCollections() // 每次都是全新对象
 *   ```
 * 在数据流里起什么作用：
 *   首次启动（localStorage 没有快照）时的初始状态来源：
 *   collections store 用它填集合与请求，environments store 用它填两个环境，
 *   settings store 用它填默认主题与超时。「设置 → 数据 → 重置」也回到这里。
 * 常见错误：
 *   1. `export const seed = {...}` 直接共享 → 重置后旧引用已经被人改过，种子里出现脏数据。
 *   2. 忘记给嵌套数组 `headers/params` 初始化为 `[]` → 模板里 `v-for` 报 undefined。
 *   3. 请求的 `url` 写成完整地址 → 演示不了「拼 baseUrl + 变量替换」的主线。
 *   4. bodyType 写成 `'JSON'` 大写 → 发送逻辑按小写判断，body 不会被带上。
 * 相关文件：
 *   src/stores/collections.js（消费集合种子）、src/stores/environments.js（消费环境种子）、
 *   src/stores/settings.js（消费默认设置）、src/utils/id.js（生成种子 id）。
 * 阅读顺序：
 *   utils/*.js → data/seed.js → api/http.js → stores/*.js。
 */
// ────────────────────────────────────────────────────────────
// 种子数据说明
// 首次打开应用时看到的示例集合、请求、环境、设置都来自这里
// ────────────────────────────────────────────────────────────
//
// 【一、为什么要种子数据】
// 1. 空应用没有教学价值，用户第一眼要能点开一个真实请求。
// 2. 示例覆盖 GET/POST/路径参数等常见形态。
// 3. 数据放独立文件，store 只负责读写，不内置示例。
//
// 【二、工厂函数】
// 1. createKV 统一生成 { id, key, value, enabled }。
// 2. createRequest 给请求补默认字段（方法、头、参数）。
// 3. createCollection 包装请求数组与 baseUrl。
// 4. 全部走工厂函数，字段顺序与默认值保持一致。
//
// 【三、演示数据】
// 1. Demo 集合指向 httpbin，可离线演示失败态。
// 2. 环境里有 baseUrl 变量，配合 {{baseUrl}} 演示替换。
// 3. 历史初始为空，由真实发送产生。
//
// 【四、常见错误】
// 1. 直接返回同一个数组引用，导入重置后数据串了。
// 2. 种子里的 id 写死重复，列表渲染 key 冲突。
//
// ────────────────────────────────────────────────────────────

import { uid } from '@/utils/id'

/**
 * 造一行 KV。
 * 为什么单独抽函数：headers / params / 变量三处都用它，形状必须一致。
 * @param {string} key
 * @param {string} value
 * @param {boolean} enabled 未勾选的行在发送时会被过滤掉
 * @returns {{ id: string, key: string, value: string, enabled: boolean }}
 */
export function createKV(key = '', value = '', enabled = true) {
  return { id: uid('kv'), key, value, enabled }
}

/**
 * 造一个请求。
 * 为什么 body 默认空、bodyType 默认 json：httpbin 的 POST 场景需要 JSON，
 * 而 GET 请求即使 bodyType 是 json 也不会带 body（发送层按 method 再判断一次）。
 * @param {Partial<{ name: string, method: string, url: string, headers: Array, params: Array, body: string, bodyType: string }>} patch
 * @returns {object}
 */
export function createRequest(patch = {}) {
  return {
    id: uid('req'),
    name: patch.name ?? '未命名请求',
    method: patch.method ?? 'GET',
    url: patch.url ?? '/get',
    headers: patch.headers ?? [createKV('Accept', 'application/json')],
    params: patch.params ?? [],
    body: patch.body ?? '',
    bodyType: patch.bodyType ?? 'json',
  }
}

/**
 * 造一个集合。
 * @param {Partial<{ name: string, description: string, baseUrl: string, color: string, requests: Array }>} patch
 * @returns {object}
 */
export function createCollection(patch = {}) {
  return {
    id: uid('col'),
    name: patch.name ?? '新集合',
    description: patch.description ?? '',
    baseUrl: patch.baseUrl ?? '',
    color: patch.color ?? 'indigo',
    requests: patch.requests ?? [],
  }
}

/**
 * 集合种子：两个集合、四个请求，和 vue2 版保持一致，方便对照两套框架。
 * 为什么「本地与变量」的 baseUrl 写 `{{BASE_URL}}`：这是变量替换功能的最小演示，
 * 切换环境后同一个请求会打到不同主机。
 * @returns {Array<object>}
 */
export function createSeedCollections() {
  return [
    createCollection({
      name: '公开 API 练习',
      description: 'httpbin.org 提供回显接口，适合观察方法、查询参数与请求体。',
      baseUrl: 'https://httpbin.org',
      color: 'indigo',
      requests: [
        createRequest({
          name: '回显查询参数',
          method: 'GET',
          url: '/get',
          params: [createKV('from', 'vue3-console'), createKV('page', '1', false)],
        }),
        createRequest({
          name: '提交 JSON 体',
          method: 'POST',
          url: '/post',
          body: '{"hello":"vue"}',
          bodyType: 'json',
        }),
        createRequest({
          name: '观察错误响应',
          method: 'GET',
          url: '/status/404',
        }),
      ],
    }),
    createCollection({
      name: '本地与变量',
      description: 'baseUrl 使用 {{BASE_URL}}，切换环境即可在 httpbin 与本地服务之间往返。',
      baseUrl: '{{BASE_URL}}',
      color: 'teal',
      requests: [
        createRequest({
          name: '任何路径回显',
          method: 'GET',
          url: '/anything',
        }),
      ],
    }),
  ]
}

/**
 * 环境种子：一个指向 httpbin（默认激活），一个指向本地假服务。
 * 为什么 `active` 字段与 store 里的 activeId 同时存在：快照序列化时数组自带标记，
 * 恢复时更容易看出来哪个是激活环境；store 会以 activeId 为准再对齐一次。
 * @returns {Array<object>}
 */
export function createSeedEnvironments() {
  return [
    {
      id: uid('env'),
      name: 'httpbin',
      active: true,
      variables: [createKV('BASE_URL', 'https://httpbin.org')],
    },
    {
      id: uid('env'),
      name: '本地',
      active: false,
      variables: [createKV('BASE_URL', 'http://127.0.0.1:8787')],
    },
  ]
}

/**
 * 默认设置：light / comfortable / 10000ms / 50 条，与规格一致。
 * @returns {{ theme: string, density: string, timeoutMs: number, historyLimit: number }}
 */
export function createDefaultSettings() {
  return {
    theme: 'light',
    density: 'comfortable',
    timeoutMs: 10000,
    historyLimit: 50,
  }
}
