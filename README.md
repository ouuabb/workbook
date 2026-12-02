# Vue 单点练习册

一个**纯静态**的 Vue 练习教程：35 个单点、两次综合练习，每个知识点只讲一件事，配一份能直接抄进项目的完整示例，示例代码带中文注释。

不依赖后端，不需要登录；页面本身只是讲解和代码，真正的练习在本地空项目里完成。

## 本地运行

```bash
npm run build   # 生成 site/
npm run dev     # 构建并启动本地预览，http://127.0.0.1:4174/
```

`npm run dev` 只负责预览。修改 `content/` 后重新执行一次即可。

## 课程结构

| 课程 | 单点 | 综合练习 |
| --- | --- | --- |
| Vue 2 + Vuex + Router 3 | 17 节 | 把练习册重写一遍 |
| Vue 3 + Pinia + Router 4 | 18 节 | 把练习册重写一遍 |

两门课都按三个阶段组织：基础篇、组件与复用、状态与路由。

每个知识点页面固定为：

1. **一句话单点**：这一节只解决什么问题。
2. **概念**：必要的边界和判断依据，不铺开百科。
3. **完整示例**：带中文注释；多文件示例会附「配套文件」。
4. **三步练习**：先跑通，再凭记忆复写，最后故意改坏再修。
5. **自检 / 常见错误 / 参考答案**：做完再看答案。

## 两日冲刺

- **Day 1**：Vue 2 的 17 个单点 + 综合练习。
- **Day 2**：Vue 3 的 18 个单点 + 综合练习。

这是全职冲刺强度（约 12–15 小时/天）。如果每天只有 6 小时，按「四天版」拆成两天基础 + 两天进阶，效果通常更好。首页只给路线，不替你排时间表。

## 本地练习项目

每门课都提供了一个最小 starter，课程首页可直接下载 `.tgz`：

```bash
tar -xzf vue3-starter.tgz
cd vue3
npm install
npm run dev
```

- Vue 2 starter 默认 `http://127.0.0.1:5172/`
- Vue 3 starter 默认 `http://127.0.0.1:5173/`

练习时只改 `src/views/Playground.vue`，把当前知识点的组件贴进去即可；多文件示例按页面标题补齐文件。不要在 starter 里继续堆业务页面。

## 目录

```text
content/courses/      课程数据（新增课程只改这里）
  vue2/               course.js + lessons.js + 可选 extras.js
  vue3/
scripts/              静态站生成器与本地预览
assets/               站点样式与脚本
starters/             两套本地练习项目
site/                 生成产物（不提交，由构建生成）
.github/workflows/    GitHub Pages 自动发布
```

## 新增一门课程

1. 新建 `content/courses/<id>/course.js`，填课程名、顺序、starter 路径。
2. 新建 `lessons.js`，导出 `lessons` 与 `getLesson`、`getNeighbors`。
3. 可选：新建 `extras.js`，给多文件示例补配套代码。
4. 执行 `npm run build`，根索引、课程首页和课程页会自动生成。

不需要改模板或首页：生成器会扫描 `content/courses/`。

## GitHub Pages

推送 `main` 后，`.github/workflows/pages.yml` 会：

1. `npm run build`
2. 上传 `site/`
3. 发布到 GitHub Pages

首次需要在仓库 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**。站点内部全部使用相对路径，因此项目页（`https://<user>.github.io/<repo>/`）也能正常打开，不需要改 `base`。

如果默认分支不是 `main`，把 workflow 里的分支名改掉即可。

仓库地址：<https://github.com/ouuabb/workbook>。首次部署需在 **Settings → Pages → Build and deployment → Source** 选择 **GitHub Actions**，然后重新运行 `Deploy Pages`。
