# Vue 单点练习册

一个纯静态的 Vue 练习教程：**38 个单点、两次结课练习**。每个知识点只讲一件事，配一段带注释的完整示例，再给一份只留 TODO 的练习模板；学习者复制模板，只写关键部分。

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
| Vue 3 + Pinia + Router 4 | 21 节 | 三页学习清单 |

两门课都按「基础篇 → 组件与复用 → 状态与路由」组织。

每个知识点页面固定为：

1. **一句话单点**：只解决一个问题。
2. **概念**：必要的边界和判断依据。
3. **完整示例**：代码来自原始练习或课程源码，中文注释保留。
4. **练习模板**：非核心代码已给出，只留带 TODO 的关键部分；可一键复制。
5. **自检 / 常见错误 / 参考答案**：做完再看答案。

Vue 3 的 57 个原始练习文件另见站点「源码」页，所有注释按原样展示。

## 两日冲刺

- **Day 1**：Vue 2 的 17 个单点 + 结课练习。
- **Day 2**：Vue 3 的 21 个单点 + 结课练习。

这是全职强度，约 12–15 小时/天。每天只有 6 小时时，按四天拆开更稳。

## Starter

课程首页可直接下载 `.tgz`：

```bash
tar -xzf vue3-starter.tgz
cd vue3
npm install
npm run dev
```

- Vue 2：`http://127.0.0.1:5172/`
- Vue 3：`http://127.0.0.1:5173/`

单文件示例放进 `src/views/Playground.vue`；多文件示例按页面标题补到 `src/` 对应目录。练习模板只要求补 TODO，不要整页照抄。

## 目录

```text
content/courses/       课程数据和 Vue 3 原始源码
  vue2/               17 个单点
  vue3/               21 个单点 + practice.js + source/
scripts/               静态站生成器与预览服务
assets/                样式与复制脚本
starters/              两套本地 starter
site/                  生成产物
.github/workflows/     Pages 自动发布
```

## 加一门课

1. 新建 `content/courses/<id>/course.js` 和 `lessons.js`。
2. 需要多文件示例时加 `extras.js`；需要逐节练习模板时加 `practice.js`。
3. 执行 `npm run build`。根索引、课程首页、课程页和源码页会按数据生成。

生成器只读接口，不需要改页面模板。

## GitHub Pages

推送 `main` 后，`.github/workflows/pages.yml` 会构建 `site/` 并发布。首次使用需在仓库 **Settings → Pages → Source** 选择 **GitHub Actions**。

仓库：<https://github.com/ouuabb/workbook>
