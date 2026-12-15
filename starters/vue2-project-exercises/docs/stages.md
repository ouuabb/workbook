# Vue 2 练习版 · 十阶段练习手册

> 本文件由源码里的 `@todo` / `@card` 标记生成，阶段编号与注释中的「阶段 N」一一对应。
> 参考版源码在 `../vue2-project`；练习版保留目录、页面、组件、样式与数据结构，把 45 张核心卡改成 `@todo`，其余 24 张保持 `@card` 只读讲解。
> 当前卡库为 `content/cards/vue2-core`，共 69 张 VUE2 核心卡，编号两级 `VUE2-系列.序号`。
> 另有 24 张 `VUE2-11.x` / `VUE2-12.x` 路由与 Vuex 专项卡（不在这 69 张里），用独立代码骨架练习，说明与验收见 `docs/vue2-router-vuex-stages.md`；它们不计入本文件的 45 个 `@todo` 与 69/69 覆盖基线。

## 使用方式

这是代码练习。每个阶段都在练习项目的 `src/` 里改代码；文档和知识卡片负责解释知识点。

### 先认识几个词

- **阶段**：`docs/stages.md` 里的一个小节，例如「阶段 1 · 骨架与路由」，表示练习顺序。
- **编号**：阶段表格「编号」列，也是知识卡片编号，例如 `VUE2-5.2`。
- **文件**：阶段表格「文件」列，路径相对练习项目根目录。
- **知识卡片（简称卡）**：zx 知识库里的一篇知识点文章，标题以 `VUE2-` 开头。
- **`@todo`**：练习项目代码里的注释占位，标出要补的代码。
- **`@card`**：源码里的只读背景讲解，说明 Vue 2 的写法与边界。

### 开始前

1. 用编辑器打开练习项目 `vue2-project-exercises`。
2. 在项目根目录安装依赖并启动：

   ```bash
   npm install
   npm run dev -- --port 5178 --strictPort
   ```

3. 浏览器打开 <http://127.0.0.1:5178/>。保存代码后页面会自动刷新。

### 每一阶段

1. 打开 `docs/stages.md`，找到当前阶段小节，读「目标」。
2. 按本阶段表格的「编号」，打开 zx 知识库阅读对应知识卡片，读完整后再改代码。
   - 表格里的编号对应源码里的 `@todo VUE2-x.y`。
   - 源码里的 `@card` 注释是背景卡，本阶段先阅读。
3. 打开表格「文件」列出的文件，在文件里搜索 `@todo VUE2-x.y`。
4. 按 TODO 注释补全代码。保持函数名、参数和导出不变。
5. 保存代码，回到浏览器操作页面。卡住时打开参考版 `starters/vue2-project` 对照，检查自己的实现。
6. 运行 `npm run build` 和 `npm run check:coverage`；再按 `README.md` 的「十个阶段」表完成本阶段验收。全部完成后进入下一阶段。

| 阶段 | 主题 | `@todo` 数量 |
| --- | --- | --- |
| 1 | 骨架与路由 | 3 |
| 2 | 状态与持久化 | 4 |
| 3 | 集合 CRUD | 2 |
| 4 | 请求编辑与表单 | 5 |
| 5 | 发送与响应 | 3 |
| 6 | 历史与重放 | 3 |
| 7 | 环境变量 | 7 |
| 8 | 组件通信 | 7 |
| 9 | 生命周期与清理 | 6 |
| 10 | 设置与数据 | 5 |

总计：`@todo` 45 张，`@card` 24 张，覆盖 69/69。

## 阶段 1 · 骨架与路由

**目标**：搭起 Vite + Vue Router 3 骨架：history 模式、`*` 404、标题与滚动、Shell 子路由出口。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-5.2 | mounted 与 DOM 就绪 | `src/components/AppShell.vue:213` |
| VUE2-13.1 | Vue Router 3 安装、路由表与动态参数 | `src/components/AppShell.vue:47` |
| VUE2-13.4 | 路由懒加载与代码分割 | `src/router/index.js:135` |

## 阶段 2 · 状态与持久化

**目标**：让 Vuex 状态可持久化：localStorage 读写、插件订阅 mutation、刷新后恢复环境与历史。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-2.4 | Object.freeze 与不可变快照 | `src/utils/storage.js:90` |
| VUE2-3.2 | computed 的缓存机制 | `src/components/ResponsePanel.vue:186` |
| VUE2-14.2 | Vuex getters 与派生状态 | `src/store/index.js:47` |
| VUE2-14.6 | Vuex 插件与 localStorage 持久化 | `src/store/plugins/persist.js:49` |

## 阶段 3 · 集合 CRUD

**目标**：完成集合与请求的增删改查：不可变更新、Vue.set、列表与详情同步。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-2.2 | 整体替换与不可变更新 | `src/views/CollectionsView.vue:280` |
| VUE2-2.3 | 数组与对象的变更检测 | `src/store/modules/collections.js:71` |

## 阶段 4 · 请求编辑与表单

**目标**：完成请求编辑表单：props 只读、v-model、自定义事件、watch 路由参数。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-3.6 | watch 的基本用法 | `src/views/RequestDetailView.vue:292` |
| VUE2-4.2 | props 的声明、类型与校验 | `src/components/AppInput.vue:135` |
| VUE2-4.4 | prop 只读与子组件回传 | `src/components/KeyValueEditor.vue:159` |
| VUE2-4.5 | 自定义事件与 $emit | `src/components/KeyValueEditor.vue:190` |
| VUE2-7.2 | 让 provide 的值保持响应式 | `src/views/RequestDetailView.vue:371` |

## 阶段 5 · 发送与响应

**目标**：完成一次发送：URL/查询串/请求头组装、AbortController 超时、响应面板与 toast。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-5.3 | updated 与避免更新循环 | `src/components/ResponsePanel.vue:213` |
| VUE2-5.4 | beforeDestroy 与资源清理 | `src/components/ToastHost.vue:87` |
| VUE2-10.2 | fetch、超时与 AbortController | `src/mixins/requestRunner.js:130` |

## 阶段 6 · 历史与重放

**目标**：历史记录：写入快照、截断上限、重放与清空持久化。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-3.3 | computed 与 method 的取舍 | `src/views/HistoryView.vue:338` |
| VUE2-5.7 | $nextTick 与更新队列 | `src/components/ResponsePanel.vue:203` |
| VUE2-14.3 | Vuex mutations 与同步提交 | `src/store/modules/history.js:51` |

## 阶段 7 · 环境变量

**目标**：环境变量：CRUD、变量替换、密钥脱敏、$watch 清理。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-3.5 | computed 的依赖边界与副作用 | `src/store/modules/environments.js:61` |
| VUE2-3.7 | watch 的监听源：路径、函数与数组 | `src/views/EnvironmentsView.vue:279` |
| VUE2-3.8 | watch 的 deep 监听 | `src/views/EnvironmentsView.vue:289` |
| VUE2-4.1 | props 是什么与单向数据流 | `src/components/AppPanel.vue:65` |
| VUE2-4.3 | props 的默认值与必填 | `src/components/AppPanel.vue:77` |
| VUE2-4.6 | 组件上的 v-model | `src/components/AppInput.vue:9` |
| VUE2-4.7 | $attrs 与透传属性 | `src/components/AppPanel.vue:90` |

## 阶段 8 · 组件通信

**目标**：组件通信：$emit、v-model、插槽、provide/inject、事件总线。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-1.6 | 事件处理与修饰符 | `src/components/AppButton.vue:138` |
| VUE2-7.1 | provide / inject 跨层注入 | `src/views/DashboardView.vue:201` |
| VUE2-7.3 | 事件总线（EventBus） | `src/components/ToastHost.vue:78` |
| VUE2-7.4 | inject 的默认值、命名冲突与调试 | `src/components/AppShell.vue:143` |
| VUE2-8.1 | 插槽基础与后备内容 | `src/components/EmptyState.vue:57` |
| VUE2-8.2 | 具名插槽 | `src/components/AppPanel.vue:14` |
| VUE2-8.3 | 作用域插槽 | `src/views/RequestDetailView.vue:46` |

## 阶段 9 · 生命周期与清理

**目标**：生命周期与清理：beforeDestroy 取消请求/退订/清定时器、$nextTick、mixin。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-5.1 | 生命周期总览 | `src/App.vue:56` |
| VUE2-5.5 | 取消请求与竞态处理 | `src/mixins/requestRunner.js:112` |
| VUE2-5.6 | 父子组件的生命周期顺序 | `src/views/CollectionDetailView.vue:287` |
| VUE2-6.2 | ref 获取组件实例 | `src/views/DashboardView.vue:262` |
| VUE2-6.3 | ref 的封装边界与替代方案 | `src/components/AppInput.vue:221` |
| VUE2-9.1 | 混入 mixin 基础 | `src/mixins/toastMixin.js:38` |

## 阶段 10 · 设置与数据

**目标**：设置与数据：过滤器、导入导出、可写 computed 与设置草稿。

| 编号 | 任务 | 文件 |
| --- | --- | --- |
| VUE2-3.4 | 可写 computed（getter/setter） | `src/views/SettingsGeneralView.vue:263` |
| VUE2-3.9 | watch 的 immediate 与初始化时序 | `src/views/SettingsGeneralView.vue:296` |
| VUE2-3.10 | watch 的新旧值、异步与批处理 | `src/views/SettingsGeneralView.vue:320` |
| VUE2-6.1 | ref 获取 DOM 节点 | `src/views/SettingsDataView.vue:305` |
| VUE2-9.3 | 过滤器 filters | `src/filters/format.js:41` |

## 贯穿全项目（只读卡 24 张）

- VUE2-1.1 插值表达式与文本输出（`src/App.vue:97`）
- VUE2-1.2 v-bind 与 v-on 的属性/事件绑定（`src/App.vue:98`）
- VUE2-1.3 class 与 style 绑定（`src/App.vue:99`）
- VUE2-1.4 条件渲染、列表渲染与 key（`src/App.vue:100`）
- VUE2-1.5 v-model 与表单控件（`src/App.vue:101`）
- VUE2-1.7 自定义指令（`src/components/AppButton.vue:172`）
- VUE2-2.1 data 与响应式系统边界（`src/main.js:55`）
- VUE2-3.1 computed 是什么（`src/components/AppShell.vue:260`）
- VUE2-4.8 inheritAttrs 与多根节点限制（`src/components/AppInput.vue:106`）
- VUE2-4.9 $refs 与 $parent/$children（`src/components/DashboardView.vue:3`）
- VUE2-4.10 组件注册：全局组件与局部组件（`src/App.vue:42`）
- VUE2-8.4 动态组件与 keep-alive（`src/App.vue:102`）
- VUE2-8.5 过渡与动画（`src/App.vue:103`）
- VUE2-9.2 mixin 的合并规则（`src/mixins/toastMixin.js:72`）
- VUE2-9.4 插件与 Vue.use（`src/components/ToastHost.vue:163`）
- VUE2-10.1 Vue 2 项目入口与 SFC 构建（`src/App.vue:3`）
- VUE2-10.3 请求 mixin 与 URL 组装（`src/mixins/requestRunner.js:188`）
- VUE2-13.2 嵌套路由与子级 router-view（`src/App.vue:104`）
- VUE2-13.3 编程式导航与 query（`src/router/index.js:226`）
- VUE2-13.5 路由守卫：全局、路由独享与组件内（`src/router/index.js:227`）
- VUE2-13.6 meta、滚动行为与 404 兜底（`src/router/index.js:228`）
- VUE2-14.1 Vuex state 与 mapState（`src/store/index.js:102`）
- VUE2-14.4 Vuex actions 与异步流程（`src/store/index.js:110`）
- VUE2-14.5 Vuex modules 与命名空间（`src/store/index.js:111`）
