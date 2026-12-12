# Vue 2 核心知识卡

容器内另有索引卡 `VUE2-0`（本文件同步维护），列出全部 69 张卡与 rid。

> 独立系列，编号 `VUE2-系列.序号`，共 69 张。容器：`bad6468f-0bbf-472a-bfac-2ba4678834d9`（公开）。
> 线上索引卡：`VUE2-0`，rid `2fe14500-c7fb-44fa-b5a2-52a654f27490`，当前版本 1.2，已加入容器且公开。
> 公开页：<https://cordis.234.wiki/v1/cards/2fe14500-c7fb-44fa-b5a2-52a654f27490>；容器资源：<https://cordis.234.wiki/api/resources/bad6468f-0bbf-472a-bfac-2ba4678834d9>。
> 覆盖 Vue 2 官方文档的核心：模板/指令/表单、响应式、computed/watch、组件通信、插槽、生命周期、ref、mixin、过滤器、provide/inject、过渡、Vuex、Vue Router 3 与项目工程化。

## 1 模板与指令

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-1.1](cards/VUE2-1.1.md) | 插值表达式与文本输出 | implemented | starters/vue2-project/src/views/DashboardView.vue |
| [VUE2-1.2](cards/VUE2-1.2.md) | v-bind 与 v-on 的属性/事件绑定 | referenced | starters/vue2-project/src/components/AppShell.vue |
| [VUE2-1.3](cards/VUE2-1.3.md) | class 与 style 绑定 | referenced | starters/vue2-project/src/components/AppShell.vue |
| [VUE2-1.4](cards/VUE2-1.4.md) | 条件渲染、列表渲染与 key | referenced | starters/vue2-project/src/views/CollectionsView.vue |
| [VUE2-1.5](cards/VUE2-1.5.md) | v-model 与表单控件 | referenced | starters/vue2-project/src/components/AppInput.vue |
| [VUE2-1.6](cards/VUE2-1.6.md) | 事件处理与修饰符 | exercised | starters/vue2-project/src/components/AppButton.vue |
| [VUE2-1.7](cards/VUE2-1.7.md) | 自定义指令 | referenced | starters/vue2-project/src/components/AppInput.vue |

## 2 响应式数据

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-2.1](cards/VUE2-2.1.md) | data 与响应式系统边界 | referenced | starters/vue2-project/src/store/modules/settings.js |
| [VUE2-2.2](cards/VUE2-2.2.md) | 整体替换与不可变更新 | exercised | starters/vue2-project/src/views/CollectionsView.vue |
| [VUE2-2.3](cards/VUE2-2.3.md) | 数组与对象的变更检测 | exercised | starters/vue2-project/src/store/modules/collections.js |
| [VUE2-2.4](cards/VUE2-2.4.md) | Object.freeze 与不可变快照 | exercised | starters/vue2-project/src/utils/storage.js |

## 3 computed 与 watch

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-3.1](cards/VUE2-3.1.md) | computed 是什么 | implemented | starters/vue2-project/src/views/DashboardView.vue |
| [VUE2-3.2](cards/VUE2-3.2.md) | computed 的缓存机制 | exercised | starters/vue2-project/src/components/ResponsePanel.vue |
| [VUE2-3.3](cards/VUE2-3.3.md) | computed 与 method 的取舍 | exercised | starters/vue2-project/src/views/HistoryView.vue |
| [VUE2-3.4](cards/VUE2-3.4.md) | 可写 computed（getter/setter） | exercised | starters/vue2-project/src/views/SettingsGeneralView.vue |
| [VUE2-3.5](cards/VUE2-3.5.md) | computed 的依赖边界与副作用 | exercised | starters/vue2-project/src/store/modules/environments.js |
| [VUE2-3.6](cards/VUE2-3.6.md) | watch 的基本用法 | exercised | starters/vue2-project/src/views/RequestDetailView.vue |
| [VUE2-3.7](cards/VUE2-3.7.md) | watch 的监听源：路径、函数与数组 | exercised | starters/vue2-project/src/views/EnvironmentsView.vue |
| [VUE2-3.8](cards/VUE2-3.8.md) | watch 的 deep 监听 | exercised | starters/vue2-project/src/views/EnvironmentsView.vue |
| [VUE2-3.9](cards/VUE2-3.9.md) | watch 的 immediate 与初始化时序 | exercised | starters/vue2-project/src/views/SettingsGeneralView.vue |
| [VUE2-3.10](cards/VUE2-3.10.md) | watch 的新旧值、异步与批处理 | exercised | starters/vue2-project/src/views/SettingsGeneralView.vue |

## 4 组件通信

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-4.1](cards/VUE2-4.1.md) | props 是什么与单向数据流 | exercised | starters/vue2-project/src/components/AppPanel.vue |
| [VUE2-4.2](cards/VUE2-4.2.md) | props 的声明、类型与校验 | exercised | starters/vue2-project/src/components/AppInput.vue |
| [VUE2-4.3](cards/VUE2-4.3.md) | props 的默认值与必填 | exercised | starters/vue2-project/src/components/AppPanel.vue |
| [VUE2-4.4](cards/VUE2-4.4.md) | prop 只读与子组件回传 | exercised | starters/vue2-project/src/components/KeyValueEditor.vue |
| [VUE2-4.5](cards/VUE2-4.5.md) | 自定义事件与 $emit | exercised | starters/vue2-project/src/components/AppButton.vue |
| [VUE2-4.6](cards/VUE2-4.6.md) | 组件上的 v-model | exercised | starters/vue2-project/src/components/KeyValueEditor.vue |
| [VUE2-4.7](cards/VUE2-4.7.md) | $attrs 与透传属性 | exercised | starters/vue2-project/src/components/AppInput.vue |
| [VUE2-4.8](cards/VUE2-4.8.md) | inheritAttrs 与多根节点限制 | implemented | starters/vue2-project/src/components/AppPanel.vue |
| [VUE2-4.9](cards/VUE2-4.9.md) | $refs 与 $parent/$children | referenced | starters/vue2-project/src/views/RequestDetailView.vue |
| [VUE2-4.10](cards/VUE2-4.10.md) | 组件注册：全局组件与局部组件 | referenced | starters/vue2-project/src/main.js |

## 5 生命周期与清理

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-5.1](cards/VUE2-5.1.md) | 生命周期总览 | exercised | starters/vue2-project/src/App.vue |
| [VUE2-5.2](cards/VUE2-5.2.md) | mounted 与 DOM 就绪 | exercised | starters/vue2-project/src/components/AppShell.vue |
| [VUE2-5.3](cards/VUE2-5.3.md) | updated 与避免更新循环 | exercised | starters/vue2-project/src/components/ResponsePanel.vue |
| [VUE2-5.4](cards/VUE2-5.4.md) | beforeDestroy 与资源清理 | exercised | starters/vue2-project/src/components/ToastHost.vue |
| [VUE2-5.5](cards/VUE2-5.5.md) | 取消请求与竞态处理 | exercised | starters/vue2-project/src/mixins/requestRunner.js |
| [VUE2-5.6](cards/VUE2-5.6.md) | 父子组件的生命周期顺序 | exercised | starters/vue2-project/src/views/CollectionDetailView.vue |
| [VUE2-5.7](cards/VUE2-5.7.md) | $nextTick 与更新队列 | exercised | starters/vue2-project/src/components/ResponsePanel.vue |

## 6 ref 与 DOM

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-6.1](cards/VUE2-6.1.md) | ref 获取 DOM 节点 | exercised | starters/vue2-project/src/views/SettingsDataView.vue |
| [VUE2-6.2](cards/VUE2-6.2.md) | ref 获取组件实例 | exercised | starters/vue2-project/src/views/DashboardView.vue |
| [VUE2-6.3](cards/VUE2-6.3.md) | ref 的封装边界与替代方案 | exercised | starters/vue2-project/src/components/AppInput.vue |

## 7 跨层通信与事件总线

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-7.1](cards/VUE2-7.1.md) | provide / inject 跨层注入 | exercised | starters/vue2-project/src/App.vue |
| [VUE2-7.2](cards/VUE2-7.2.md) | 让 provide 的值保持响应式 | exercised | starters/vue2-project/src/views/DashboardView.vue |
| [VUE2-7.3](cards/VUE2-7.3.md) | 事件总线（EventBus） | exercised | starters/vue2-project/src/mixins/toastMixin.js |
| [VUE2-7.4](cards/VUE2-7.4.md) | inject 的默认值、命名冲突与调试 | exercised | starters/vue2-project-exercises/src/components/AppShell.vue |

## 8 插槽、动态组件与过渡

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-8.1](cards/VUE2-8.1.md) | 插槽基础与后备内容 | exercised | starters/vue2-project/src/components/AppPanel.vue |
| [VUE2-8.2](cards/VUE2-8.2.md) | 具名插槽 | exercised | starters/vue2-project/src/components/AppPanel.vue |
| [VUE2-8.3](cards/VUE2-8.3.md) | 作用域插槽 | exercised | starters/vue2-project/src/views/RequestDetailView.vue |
| [VUE2-8.4](cards/VUE2-8.4.md) | 动态组件与 keep-alive | referenced | starters/vue2-project/src/views/SettingsView.vue |
| [VUE2-8.5](cards/VUE2-8.5.md) | 过渡与动画 | referenced | starters/vue2-project/src/components/ToastHost.vue |

## 9 复用与全局 API

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-9.1](cards/VUE2-9.1.md) | 混入 mixin 基础 | exercised | starters/vue2-project/src/mixins/toastMixin.js |
| [VUE2-9.2](cards/VUE2-9.2.md) | mixin 的合并规则 | referenced | starters/vue2-project/src/mixins/toastMixin.js |
| [VUE2-9.3](cards/VUE2-9.3.md) | 过滤器 filters | exercised | starters/vue2-project/src/filters/format.js |
| [VUE2-9.4](cards/VUE2-9.4.md) | 插件与 Vue.use | referenced | starters/vue2-project/src/main.js |

## 10 工程入口与请求

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-10.1](cards/VUE2-10.1.md) | Vue 2 项目入口与 SFC 构建 | implemented | starters/vue2-project/src/main.js |
| [VUE2-10.2](cards/VUE2-10.2.md) | fetch、超时与 AbortController | exercised | starters/vue2-project/src/mixins/requestRunner.js |
| [VUE2-10.3](cards/VUE2-10.3.md) | 请求 mixin 与 URL 组装 | implemented | starters/vue2-project/src/mixins/requestRunner.js |

## 13 Vue Router 3

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-13.1](cards/VUE2-13.1.md) | Vue Router 3 安装、路由表与动态参数 | exercised | starters/vue2-project/src/router/index.js |
| [VUE2-13.2](cards/VUE2-13.2.md) | 嵌套路由与子级 router-view | referenced | starters/vue2-project/src/router/index.js |
| [VUE2-13.3](cards/VUE2-13.3.md) | 编程式导航与 query | referenced | starters/vue2-project/src/views/NotFoundView.vue |
| [VUE2-13.4](cards/VUE2-13.4.md) | 路由懒加载与代码分割 | exercised | starters/vue2-project/src/router/index.js |
| [VUE2-13.5](cards/VUE2-13.5.md) | 路由守卫：全局、路由独享与组件内 | referenced | starters/vue2-project/src/router/index.js |
| [VUE2-13.6](cards/VUE2-13.6.md) | meta、滚动行为与 404 兜底 | referenced | starters/vue2-project/src/router/index.js |

## 14 Vuex

| 编号 | 标题 | 覆盖级别 | 项目落点 |
| --- | --- | --- | --- |
| [VUE2-14.1](cards/VUE2-14.1.md) | Vuex state 与 mapState | referenced | starters/vue2-project/src/views/SettingsGeneralView.vue |
| [VUE2-14.2](cards/VUE2-14.2.md) | Vuex getters 与派生状态 | exercised | starters/vue2-project/src/store/index.js |
| [VUE2-14.3](cards/VUE2-14.3.md) | Vuex mutations 与同步提交 | exercised | starters/vue2-project/src/views/SettingsDataView.vue |
| [VUE2-14.4](cards/VUE2-14.4.md) | Vuex actions 与异步流程 | referenced | starters/vue2-project/src/views/SettingsGeneralView.vue |
| [VUE2-14.5](cards/VUE2-14.5.md) | Vuex modules 与命名空间 | implemented | starters/vue2-project/src/store/modules/settings.js |
| [VUE2-14.6](cards/VUE2-14.6.md) | Vuex 插件与 localStorage 持久化 | exercised | starters/vue2-project/src/store/index.js |
