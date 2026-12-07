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
  main.js                         createApp / pinia / router
  styles.css                      极简样式
  stages/
    01-shell/                    App.vue + 阶段说明
    02-workbench/                HomeView + 输入/响应组件
    03-collections/              集合页、集合 store、请求列表
    04-detail/                   请求详情 + 离开守卫
    05-history/                  历史页 + 历史 store
    06-environments/             环境页 + 环境 store
    07-feedback/                 ToastHost + mitt
    08-settings/                 设置、持久化插件、Options API 对照
    09-router/                   路由表 + 404
    10-integration/              验收说明
docs/stages.md                   分阶段任务
```

## 阶段

| 阶段 | 主题 | 主要文件 |
| --- | --- | --- |
| 01 | 能跑起来 | `README.md`、`src/stages/09-router/index.js` |
| 02 | 请求工作台 | `src/stages/02-workbench/HomeView.vue` |
| 03 | 集合与请求 | `src/stages/03-collections/CollectionsView.vue`、`src/stages/03-collections/CollectionDetailView.vue` |
| 04 | 编辑与离开守卫 | `src/stages/04-detail/RequestDetailView.vue` |
| 05 | 历史与 query | `src/stages/05-history/HistoryView.vue` |
| 06 | 环境变量 | `src/stages/06-environments/EnvironmentsView.vue` |
| 07 | 组件契约 | `src/stages/02-workbench/AppInput.vue`、`src/stages/02-workbench/KeyValueEditor.vue` |
| 08 | 通知与 mitt | `src/stages/07-feedback/ToastHost.vue`、`src/stages/07-feedback/useToast.js` |
| 09 | Pinia 持久化与插件 | `src/stages/08-settings/pinia.js` |
| 10 | 路由守卫与集成 | `src/stages/09-router/index.js`、全部页面 |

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
