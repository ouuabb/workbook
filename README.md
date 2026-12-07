# Vue 单点练习册

一个纯静态的 Vue 练习教程：**52 个单点、四次结课练习**。每个知识点只讲一件事，配一段带注释的完整示例，再给一份只留 TODO 的练习模板；学习者复制模板，只写关键部分。

不需要登录，也没有后端。页面负责讲解和代码，真正的练习在本地 starter 里完成。

## 本地运行

```bash
npm run build   # 生成 site/
npm run dev     # 构建并启动预览，http://127.0.0.1:4174/
```

修改 `content/` 后重新执行 `npm run build`。

## 课程

| 课程 | 单点 | 结课练习 |
| --- | --- | --- |
| Vue 2 + Vuex 3 + Router 3 | 17 节 | 三页学习清单 |
| Vue 3 核心（Composition API） | 19 节 | API 调试台（18 个知识点 + Router/Pinia） |
| Vue Router 4 | 8 节 | 一条五页路由链 |
| Pinia 4 | 8 节 | 一个能持久化的购物车 |

四门课都按「基础 → 组合 → 动手练习」组织。Vue 3 只讲 Vue 3 本身；路由和状态管理各有独立路径，不混在 Vue 3 课里。

每个知识点页面固定为：

1. **一句话单点**：只解决一个问题。
2. **概念**：必要的边界和判断依据。
3. **完整示例**：代码来自原始练习或课程源码，中文注释保留。
4. **练习模板**：非核心代码已给出，只留带 TODO 的关键部分；可一键复制。
5. **自检 / 常见错误 / 参考答案**：做完再看答案。

Vue 3 的 57 个原始练习文件另见站点「源码」页，所有注释按原样展示。它们包含拆分前的 Router/Pinia 示例，作为历史参考保留；当前主线以三门独立课程为准。

### Vue 3 综合项目

Vue 3 的结课练习是一个极简的多页面「API 调试台」：

- 参考版下载：`starters/vue3-project-starter.zip`，或课程结课页的「下载参考版」。
- 练习版下载：`starters/vue3-project-exercises-starter.zip`；源码 `starters/vue3-project-exercises/`，端口 `5176`。
- 参考版源码：`starters/vue3-project/`，端口 `5175`。
- 覆盖 18 个 Vue 3 核心知识点，并串起 Vue Router 与 Pinia 的核心用法。
- 页面包括工作台、集合、请求详情、历史、环境和嵌套设置；不接后端，不做登录。
- 请求直接发往公开 API，数据只保存在当前浏览器的 localStorage。
- 练习版按 10 个阶段在文件内标 TODO，任务和验收见 `docs/stages.md`。
- 第一遍照着参考版抄并跑通；第二遍再按阶段 TODO 重写，不要从零搭环境。

## 两日冲刺

- **Day 1**：Vue 2 的 17 个单点 + 结课练习。
- **Day 2**：Vue 3 的 19 个单点 + 结课练习。
- **加练**：Vue Router 与 Pinia 各约 3 小时，可以放在第三天，也可以按需插入。

这是全职强度，约 10–13 小时/天。每天只有 6 小时时，按四天拆开更稳。

## Starter

课程首页可直接下载 `.zip`：

```powershell
Expand-Archive .\vue3-starter.zip -DestinationPath vue3
cd vue3
npm install
npm run dev
```

ZIP 根目录直接是项目文件，不再套项目名文件夹；解压工具创建的同名目录就是唯一一层。

- Vue 2：`http://127.0.0.1:5172/`
- Vue 3：`http://127.0.0.1:5173/`
- Vue 3 综合项目：`http://127.0.0.1:5175/`
- Vue Router / Pinia：直接复用 Vue 3 starter，不再重复安装一套 Vite 项目。

单文件示例放进 `src/views/Playground.vue`；多文件示例按页面标题补到 `src/` 对应目录。第一遍可以整页照着抄，跑通后再按 TODO 重写。

## 目录

```text
content/courses/       课程数据和 Vue 3 原始源码
  vue2/               17 个单点 + practice.js
  vue3/               19 个单点 + practice.js + source/
  vue-router/         8 个单点 + practice.js
  pinia/              8 个单点 + practice.js
scripts/               静态站生成器与预览服务
assets/                样式与复制脚本
starters/              本地 starter + API 调试台参考版/练习版
site/                  生成产物
.github/workflows/     Pages 自动发布
```

## 加一门课

1. 新建 `content/courses/<id>/course.js` 和 `lessons.js`。
2. 需要多文件示例时加 `extras.js`；需要逐节练习模板时加 `practice.js`。
3. 执行 `npm run build`。根索引、课程首页和知识点页会按数据生成。

生成器只读接口，不需要改页面模板。

## GitHub Pages

推送 `main` 后，`.github/workflows/pages.yml` 会构建 `site/` 并发布。首次使用需在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**。

仓库：<https://github.com/ouuabb/workbook>
