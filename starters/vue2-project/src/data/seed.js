/*
 * 本文件教什么：
 *   应用一开始有哪些数据：两个集合、四个请求、两个环境、一套默认设置。
 * API / 语法最小用法：
 *   export function createSeedCollections() { return clone(COLLECTIONS) }
 * 在数据流里起什么作用：
 *   它是 Vuex 各模块 state 的初始值，也是“重置数据”的复原点。
 *   返回的是深拷贝，保证每个模块拿到的是自己的副本，改自己不会污染种子常量。
 * 常见错误：
 *   1. 直接把种子对象赋给 state：重置后与上一次的状态共享引用，改了旧数据也变；
 *   2. 请求的 method 写成小写 'get'：筛选与徽章按大写匹配，样式会失效；
 *   3. 环境的 variables 里 key 带花括号 `{{BASE_URL}}`：替换时找不到变量名。
 * 相关文件：
 *   src/utils/storage.js（clone）、src/store/modules/*.js、src/views/SettingsDataView.vue。
 * 阅读顺序：
 *   src/utils/id.js → 本文件 → src/store/index.js → src/store/modules/collections.js。
 */

import { clone } from '@/utils/storage'

// 集合的 baseUrl 有两种形态：绝对地址（httpbin）与变量占位（{{BASE_URL}}）。
// 后者用来演示“环境切换后同一个请求发往不同地址”，是调试台的核心卖点之一。
const COLLECTIONS = [
  {
    id: 'demo',
    name: '公开 API 练习',
    description: '用 httpbin 验证请求构造：查询参数、JSON 请求体、错误状态码。',
    baseUrl: 'https://httpbin.org',
    color: '#2f6fde',
    requests: [
      {
        id: 'demo',
        name: '回显查询参数',
        method: 'GET',
        // 相对路径：真正发出去的地址会与集合 baseUrl 拼接。
        url: '/get',
        headers: [{ id: 'h-demo-1', key: 'Accept', value: 'application/json', enabled: true }],
        params: [{ id: 'q-demo-1', key: 'source', value: 'vue2-console', enabled: true }],
        body: '',
        bodyType: 'none'
      },
      {
        id: 'req-post',
        name: '提交 JSON 请求体',
        method: 'POST',
        url: '/post',
        headers: [{ id: 'h-post-1', key: 'Content-Type', value: 'application/json', enabled: true }],
        params: [],
        body: '{\n  "hello": "vue",\n  "framework": "Vue 2"\n}',
        bodyType: 'json'
      },
      {
        id: 'req-404',
        name: '观察错误响应',
        method: 'GET',
        url: '/status/404',
        headers: [],
        params: [],
        body: '',
        bodyType: 'none'
      }
    ]
  },
  {
    id: 'local',
    name: '本地与变量',
    description: 'baseUrl 里带 {{BASE_URL}}，切换环境即可把请求发往不同主机。',
    baseUrl: '{{BASE_URL}}',
    color: '#b45309',
    requests: [
      {
        id: 'req-anything',
        name: '变量替换后的任意地址',
        method: 'GET',
        url: '/anything',
        headers: [],
        params: [{ id: 'q-anything-1', key: 'page', value: '1', enabled: false }],
        body: '',
        bodyType: 'none'
      }
    ]
  }
]

const ENVIRONMENTS = [
  {
    id: 'env-httpbin',
    name: 'httpbin',
    active: true,
    variables: [
      { id: 'var-base', key: 'BASE_URL', value: 'https://httpbin.org', enabled: true },
      { id: 'var-ua', key: 'USER_AGENT', value: 'vue2-console', enabled: false }
    ]
  },
  {
    id: 'env-local',
    name: '本地',
    active: false,
    variables: [{ id: 'var-base-local', key: 'BASE_URL', value: 'http://127.0.0.1:8787', enabled: true }]
  }
]

const SETTINGS = {
  theme: 'light',
  density: 'comfortable',
  timeoutMs: 10000,
  historyLimit: 50
}

// 历史记录不在种子数据里：教学项目希望第一次打开时历史是空的，
// 用户可以清楚看到“发一次请求 → 多一条历史”的因果关系。
const HISTORY = []

export function createSeedCollections() {
  return clone(COLLECTIONS)
}

export function createSeedEnvironments() {
  return clone(ENVIRONMENTS)
}

export function createSeedSettings() {
  return clone(SETTINGS)
}

export function createSeedHistory() {
  return clone(HISTORY)
}

// 重置/导入时用得到：一次拿到全部种子，避免各视图分别 import 四个函数。
export function createSeedState() {
  return {
    collections: createSeedCollections(),
    environments: createSeedEnvironments(),
    settings: createSeedSettings(),
    history: createSeedHistory()
  }
}

/*
 * ── 逐段导读：种子数据不是“测试数据”，而是教学脚手架 ─────────────
 *
 * 【1】为什么要有种子。
 *   第一次打开应用时，空数组会让用户面对“新建集合 → 新建请求 → 配环境”三重空白，
 *   教学重点（发送、历史、环境替换）根本走不到。两个集合、四个请求、两个环境
 *   把用户直接带到“可以点发送”的位置，同时每个请求只演示一个知识点：
 *   demo/get 演示查询参数、req-post 演示 JSON body、req-404 演示非 2xx、
 *   local/anything 演示 {{BASE_URL}} 环境替换。
 *
 * 【2】种子必须可重复生成。
 *   createSeedCollections() 每次返回 clone(COLLECTIONS)，而不是直接返回常量。
 *   如果直接返回常量，用户删除一个请求会改到模块级对象：
 *   刷新后又“长回来”倒还好，但在同一次会话里重置数据会拿到被改过的种子，
 *   越重置越脏。clone 保证每次都是干净副本。
 *
 * 【3】id 是稳定字符串，不是随机数。
 *   种子 id（demo、req-post、env-httpbin）必须在文档、路由示例、测试里可引用；
 *   随机 id 会让 /collections/demo/requests/demo 这类教学 URL 失效。
 *   新增数据才用 createId()，种子是例外——它要可预期。
 *
 * 【4】method 必须大写。
 *   RequestMethodBadge 的样式映射、History 的 method 过滤、runner 的 body 处理
 *   都按大写比较；如果种子里写 'get'，页面能显示但筛选/样式会错。
 *   action 里也统一 toUpperCase()，双保险。
 *
 * 【5】baseUrl 的两种形态是刻意设计的对照。
 *   'https://httpbin.org' 是绝对地址，resolveUrl 会直接拼相对路径；
 *   '{{BASE_URL}}' 是变量占位，发送时从 active environment 替换。
 *   同一个请求在“httpbin”环境发往公网，在“本地”环境发往 127.0.0.1:8787，
 *   用户切换环境后点发送就能看到 URL 变化，不必改请求本身。
 *
 * 【6】环境变量里 BASE_URL 不带花括号。
 *   variables 的 key 是变量名，applyVariables 自己加 {{ }} 匹配；
 *   如果 key 写成 '{{BASE_URL}}'，替换时永远匹配不到，表现为“环境不生效”。
 *   这是初学者最常见的一个错，文件头也专门列了。
 *
 * 【7】settings 的默认值对应“开箱可用”：
 *   theme=light（深色留给用户主动选）、density=comfortable（紧凑是可选）、
 *   timeoutMs=10000（httpbin 偶尔慢，10s 比 3s 稳）、historyLimit=50（够回看又不撑爆存储）。
 *   这些值也会出现在设置页的“恢复默认”里，保持一致。
 *
 * 【8】history 种子是空数组。
 *   历史是用户行为的产物，预置假历史会让人以为“我没发过怎么有记录”。
 *   空历史也让 History 页的空态（EmptyState）有真实展示机会。
 *
 * 【9】createSeedState 是“重置/导入”的公共入口。
 *   SettingsDataView 的重置按钮直接用它，避免 reset 逻辑散落在四个模块里；
 *   导入文件的结构也与它一致（collections/environments/settings/history），
 *   用户可以把导出的 data 原样喂给导入，形成闭环。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. clone 是 JSON 深拷贝：种子不能含函数、Date、undefined；当前字段全是原始值/数组，安全。
 * 2. 修改种子后忘记改 reset：重置会回到旧种子；种子与 createSeedState 必须同源。
 * 3. 环境 active 字段只应有一个 true；setActive mutation 负责互斥，种子里也遵守。
 * 4. 请求的 headers/params 行必须带 id；KeyValueEditor 用 id 做 :key，
 *    重复 id 会导致删一行却渲染错行。
 *
 * ── 与 Vue 3 参考版对照 ─────────────────────────────────────────
 * 种子文件与框架无关，Vue 3 版可以直接复用同一份结构；
 * 差别只在“谁消费它”：Vue 3 的 store 初始化同样调用 createSeedState()。
 * 如果未来换成 Pinia，种子仍然不需要改——数据形状是领域模型，不是框架 API。
 */


/*

 * ── 阅读复盘：种子数据 ─────────────────────────────────────
 * 首次启动时如果没有存储，用种子数据让用户一进来就能点“发送”，
 * 而不是面对空列表。
 *
 * 【1】两个演示集合
 * demo「公开 API 练习」baseUrl=https://httpbin.org：
 *   GET /get 回显查询参数；POST /post 回显 JSON；GET /status/404
 *   用来观察错误响应。
 * local「本地与变量」baseUrl={{BASE_URL}}：GET /anything，
 *   用于演示环境变量替换（需要本地服务时改环境）。
 *
 * 【2】两个环境
 * httpbin：BASE_URL=https://httpbin.org，active；
 * 本地：BASE_URL=http://127.0.0.1:8787。
 * 默认激活 httpbin，保证开箱即用。
 *
 * 【3】id 的稳定性
 * 使用固定 id（demo、req-post、env-httpbin），路由 /collections/demo
 * 可以直接访问；如果每次随机 id，文档里的链接就失效。
 *
 * 【4】为什么种子不写 localStorage
 * seed 只返回对象；由 store 初始化时决定是否写入。这样测试可以
 * 直接 import seed 而不污染浏览器存储。
 *
 * 【5】重置
 * 用户点“重置”时，store 重新使用 seed 的深拷贝；不要在 seed 上
 * 直接改，否则第二次重置会拿到被改过的数据。
 *
 * 【6】常见错误：seed 里放当前时间
 * 每次加载时间不同，导致“是否首次启动”的判断不稳定；
 * 种子数据应尽量纯静态。
 *
 * 【7】常见错误：httpbin 不可用
 * 公网服务可能超时/被墙；这不是种子 bug。UI 应显示网络错误，
 * 并提示切换到本地环境。
 *
 * 【8】测试建议
 * 1）清空存储后刷新，应看到两个集合；
 * 2）/collections/demo 可直接打开；
 * 3）发送 GET /get 应返回 200；
 * 4）重置后种子恢复原样。


 */
