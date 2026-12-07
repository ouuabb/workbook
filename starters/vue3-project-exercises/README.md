# 阅读清单：Vue 3 综合练习版

这个项目只提供骨架和任务。你需要按阶段补完主要流程，让它达到参考版的功能。

参考版在同一个仓库的 `starters/vue3-project`，但请先自己写。卡住超过 20 分钟再看参考版。

## 运行

```bash
npm install
npm run dev
```

默认端口是 5176，可以和参考版的 5175 同时运行。

## 先看什么

1. 打开 `docs/stages.md`，按 01 到 10 的顺序做。
2. 在项目里搜索 `TODO`，每次只处理当前阶段。
3. 每完成一个阶段，运行页面，按该阶段的验收项检查。
4. 全部完成后再对照参考版，检查命名、边界和遗漏。

## 目录

```text
src/
  App.vue
  main.js
  router/index.js
  stores/
  composables/useToast.js
  utils/emitter.js
  components/
  pages/
  styles.css
docs/
  stages.md
```

## 约束

- 不引入新的 UI 库。
- 不删除现有的页面结构。
- 不把 CSS 写得更复杂；先完成功能。
- 不把答案写回练习版；答案只在参考版里。
