# Vue 3 API 调试台（练习版）

这是参考版对应的练习版。它保留了目录、路由表、store 接口、组件和样式，但把主要工作流留成 TODO。

先不要从零搭架子。先把项目跑起来，再按 `docs/stages.md` 的顺序补代码。卡住 20 分钟再看参考版。

```bash
npm install
npm run dev
```

打开 http://127.0.0.1:5176/ 。

## 两个原则

1. **先写主流程，再补细节**：先让请求发出去、集合列表出现，再处理空状态、错误和样式。
2. **不要整页复制参考版**：可以参考函数结构，但先自己写一遍；否则只是抄。

## 目录

```text
src/
  App.vue                 导航、provide、ToastHost
  main.js                 createApp / pinia / router
  router/index.js         路由与守卫（已保留路由表，守卫留 TODO）
  stores/                 数据契约（已给数据结构，部分动作留 TODO）
  components/             输入、参数编辑、请求列表、响应面板、通知
  pages/                  主要页面，全部留 TODO
  composables/            useRequestRunner、useToast
  utils/                  URL、格式化、事件总线
  styles.css              极简样式
docs/stages.md            分阶段任务
```

## 阶段

| 阶段 | 主题 | 主要文件 |
| --- | --- | --- |
| 01 | 能跑起来 | `README.md`、`router/index.js` |
| 02 | 请求工作台 | `pages/HomeView.vue` |
| 03 | 集合与请求 | `pages/CollectionsView.vue`、`CollectionDetailView.vue` |
| 04 | 编辑与离开守卫 | `pages/RequestDetailView.vue` |
| 05 | 历史与 query | `pages/HistoryView.vue` |
| 06 | 环境变量 | `pages/EnvironmentsView.vue` |
| 07 | 组件契约 | `components/AppInput.vue`、`KeyValueEditor.vue` |
| 08 | 通知与 mitt | `components/ToastHost.vue`、`composables/useToast.js` |
| 09 | Pinia 持久化与插件 | `stores/index.js` |
| 10 | 路由守卫与集成 | `router/index.js`、全部页面 |

每个阶段的目标、步骤和验收标准都在 `docs/stages.md`。

## 验收

全部完成后，应该至少能：

- 发送请求，看到状态码、耗时和 JSON。
- 保存请求到集合，从集合详情进入编辑，再删除。
- 有未保存修改时，离开编辑页会确认。
- 历史可以筛选和重放。
- 环境变量 `{{baseUrl}}` 能替换。
- 刷新后集合、历史、设置还在。
- 设置页的嵌套路由、Options API 对照和空状态都正常。

## 参考版

参考版在 `../vue3-project`。建议顺序：

1. 先读参考版对应页面的 script。
2. 关掉参考版，自己写。
3. 对比行为，不看代码。
4. 卡住 20 分钟再看参考版。

不要一上来把参考版整页复制；练习的是流程，不是复制速度。
