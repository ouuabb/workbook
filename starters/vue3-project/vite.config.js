/**
 * 本文件教什么：
 *   1. Vite 5 的最小配置长什么样：`plugins` + `server` + `resolve.alias` 三段就够。
 *   2. 为什么 Vue 项目需要 `@vitejs/plugin-vue`：Vite 本身只认识 JS/CSS，
 *      `.vue` 单文件组件要靠这个插件编译成可执行的 JS 模块。
 *   3. 开发服务器端口为什么要写死：教学项目的验收脚本要 curl 固定端口。
 * API / 语法最小用法：
 *   ```js
 *   import { defineConfig } from 'vite'
 *   import vue from '@vitejs/plugin-vue'
 *   export default defineConfig({ plugins: [vue()], server: { port: 5175 } })
 *   ```
 *   路径别名用 `resolve.alias` 配 `@`，这样深层目录不用写 `../../../`。
 * 在数据流里起什么作用：
 *   构建期入口。`index.html` 里的 `/src/main.js` 会被它接管，`src/**` 里所有
 *   `.vue` 文件在这里被编译成渲染函数，`@` 别名在所有 import 中被解析。
 *   运行时不参与数据流，只决定「源码如何变成浏览器能跑的包」。
 * 常见错误：
 *   1. 忘记 `plugins: [vue()]` → 报 `Failed to parse source for import analysis`
 *      或 `.vue` 文件被当成 JS 解析。
 *   2. alias 用相对路径拼接（`'./src'`）→ 在其他工作目录启动时解析失败；
 *      这里用 `fileURLToPath(new URL('./src', import.meta.url))` 拿绝对路径。
 *   3. 端口被占用时不加 `strictPort` → Vite 会悄悄换到 5176，验收脚本 curl 落空。
 *   4. 在 `defineConfig` 里写 Node 才有的变量名（如 `__dirname`）→ ESM 下未定义。
 * 相关文件：
 *   index.html（HTML 入口）、src/main.js（JS 入口）、package.json（依赖与脚本）。
 * 阅读顺序：
 *   package.json → vite.config.js → index.html → src/main.js → src/App.vue。
 */
import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  // 只装一个插件：把 .vue 编译成组件对象。
  plugins: [vue()],
  resolve: {
    alias: {
      // 用 URL 转绝对路径，避免依赖 Node 的 __dirname（ESM 里没有）。
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    // 规格里的固定端口：vue3 参考版 5175，练习版 5176。
    port: 5175,
    // 端口被占用时直接失败，而不是悄悄换端口导致验收脚本测不到。
    strictPort: true,
    watch: {
      // 编辑器原子保存时会先创建 .*.tmpdir 再替换文件；Windows 上监听这些临时目录会报 EBUSY，直接忽略。
      ignored: ['**/.*.tmpdir/**', '**/.chrome-profile/**', '**/dist/**'],
    },
  },
})
