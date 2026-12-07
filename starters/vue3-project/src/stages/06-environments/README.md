# 阶段 06-environments · 环境变量

> 参考版：用环境变量替换 URL 里的占位符，理解 Options Store 与可写 computed。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `environments.js` | Options Store、state / getters / actions、只存 id 的建模 | `state()` 为什么是函数；`activeEnvironment` getter | 能说出“为什么只存 activeId 而不是整个环境对象” |
| `EnvironmentsView.vue` | 可写 `computed`（get / set）、组件上的 `v-model` | `baseUrl` 的 get 与 set | 改 baseUrl 后工作台的“实际请求”提示同步变化，且刷新后还在 |

## 本阶段读法

1. 先读 `environments.js`：这是本项目唯一的 Options Store 风格示例（`settings.js` 也是），与 03/05 的 Setup Store 对照。
2. 再读 `EnvironmentsView.vue` 的 `baseUrl`：一个可写 computed 就把“读当前值”和“写回 store”合在一起。
3. 然后回到 `02-workbench/HomeView.vue`，搜 `interpolate` / `variables`，看环境变量如何影响真正发出的 URL。
4. 注意 `{{baseUrl}}` 是普通文本占位符，不是 Vue 插值，所以模板里用 `v-pre` 保持原样显示。

## 关键知识点

- Options Store
- getters
- 可写 computed
- 跨组件共享

## 对应 zx 笔记

- [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
- [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
- [Pinia 官方文档：State](https://pinia.vuejs.org/core-concepts/state.html)

## 本阶段必须完成

- [ ] 补环境列表与当前环境
- [ ] 补变量编辑
- [ ] 让工作台使用解析后的 URL

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**ref 与 computed**

- 环境列表用 `ref` 保存；当前环境用 computed 从 id 找对象。
- 可写 computed 可以把“读取当前环境”和“切换当前环境”放在一起。

**响应式对象**

- reactive 适合保存一组会一起变化的字段；单个值优先 ref。
- 不要把 props 直接交给 v-model；通过 emit 或可写 computed 更新。

