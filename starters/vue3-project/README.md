# 阅读清单：Vue 3 综合参考版

一个极简的多页面阅读记录应用。它只服务于练习，不接后端，也没有登录系统。

## 运行

```bash
npm install
npm run dev
```

打开终端给出的地址，默认端口是 5175。

## 场景

第一次打开会进入欢迎页，输入名字后进入首页。名字只保存在浏览器里，路由守卫用它演示“未完成前置条件时重定向”。

页面分为：

- 首页：当前读者、统计摘要和最近书目。
- 书单：搜索、筛选、新增、删除、切换阅读状态。
- 详情：修改书名、作者、评分和标签，未保存时离开会提示。
- 统计：完成情况和评分分布。
- 设置：嵌套路由，分为读者资料和显示设置。
- 404：兜底页面。

## 文件结构

```text
src/
  App.vue                 根组件，导航和 provide
  main.js                 创建 Pinia 和 Router
  router/index.js         路由表、懒加载、守卫
  stores/
    index.js              Pinia 持久化插件
    session.js            Options Store
    books.js              Setup Store
    ui.js                 界面偏好
  composables/useToast.js 事件通知 hook
  utils/emitter.js        mitt 事件总线
  components/
    BaseInput.vue         v-model、$attrs、defineExpose
    BookCard.vue          props、emits、具名/作用域插槽
    AppPanel.vue          具名插槽
    ToastHost.vue         mitt 监听、生命周期清理
    ClockBadge.vue        定时器和卸载清理
    ParentProbe.vue       $parent 演示
  pages/                  页面和嵌套设置页
  styles.css              全站极简样式
```

## 知识点对照

| 知识点 | 位置 |
| --- | --- |
| setup 与 script setup | 所有组件；对比看 `App.vue` 和 `WelcomePage.vue` |
| ref、reactive | `stores/books.js`、`pages/BookDetailPage.vue` |
| ref 与 reactive 对比 | `stores/books.js` 用 ref，详情表单用 reactive |
| toRef、toRefs | `BookDetailPage.vue` 的 `toRef(props, 'id')`；页面用 `storeToRefs` |
| computed | `stores/books.js` 的筛选和统计 |
| watch | `BooksPage.vue` 同步 URL query |
| watchEffect | `StatsPage.vue` 更新页面标题 |
| 生命周期 | `ClockBadge.vue`、`ToastHost.vue` |
| 模板 ref 与组件实例 | `WelcomePage.vue`、`BooksPage.vue`、`BaseInput.vue` |
| props | `BookCard.vue`、`AppPanel.vue` |
| composables | `composables/useToast.js` |
| props 与 emits | `BookCard.vue` 到 `BooksPage.vue` |
| mitt | `utils/emitter.js`、`ToastHost.vue` |
| v-model 与 $attrs | `BaseInput.vue` |
| $refs、$parent | 父页面模板 ref；`ParentProbe.vue` 读取父组件暴露的标题 |
| provide/inject | `App.vue` 提供 `appName`，`ProfilePane.vue` 注入 |
| 具名插槽、作用域插槽 | `AppPanel.vue`、`BookCard.vue` |
| Router 动态参数 | `/books/:id` |
| Router 嵌套路由 | `/settings/profile`、`/settings/appearance` |
| 编程式导航 | 详情页保存、删除、欢迎页跳转 |
| 路由懒加载 | `router/index.js` 的 `import()` |
| 全局守卫 | `beforeEach` 检查名字 |
| 组件内守卫 | `BookDetailPage.vue` 的 `onBeforeRouteLeave` |
| meta、scrollBehavior、404 | `router/index.js` |
| Pinia state/getter/action | `session.js`、`books.js` |
| Setup Store | `books.js`、`ui.js` |
| storeToRefs | 首页、书单、统计 |
| Pinia 插件 | `stores/index.js` 的 localStorage 持久化 |
| 组合多个 store | `books.js` 在 action 中读取 session |

## 建议练习顺序

1. 先运行，把每个页面点一遍。
2. 打开浏览器开发者工具，清空 localStorage，观察欢迎页和守卫。
3. 按练习版 `docs/stages.md` 的顺序做 TODO，不要一开始看本项目的实现。
4. 卡住超过 20 分钟，再对照本项目的同名文件。

## 不包含

- 后端、登录、权限系统。
- TypeScript。
- 组件库和复杂动画。

这些内容不属于本次 Vue 3 核心练习。
