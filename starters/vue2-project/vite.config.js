/*
 * 本文件教什么：
 *   Vite 5 如何编译 Vue 2 单文件组件，以及 `@` 别名如何替代一长串相对路径。
 * API / 语法最小用法：
 *   import vue from '@vitejs/plugin-vue2'
 *   export default defineConfig({ plugins: [vue()], resolve: { alias: { '@': ... } } })
 * 在数据流里起什么作用：
 *   开发期：Vite 把 .vue 的 template 交给 vue-template-compiler 编译成 render 函数；
 *   构建期：Rollup 依据本文件把 src/main.js 作为入口打成 dist/。
 *   本文件不参与运行时，但决定了源码里的 import 写法能不能被解析。
 * 常见错误：
 *   1. 用 @vitejs/plugin-vue（Vue 3 专用）配 Vue 2，构建时报 `vue` 版本不匹配；
 *   2. 写了 `@` 别名却忘了同步配置编辑器的 jsconfig，编辑器标红但能构建；
 *   3. 把 `type: "module"` 的 package.json 去掉后仍用 ESM 语法写 vite.config.js。
 * 相关文件：
 *   index.html（构建入口）、src/main.js（模块入口）、package.json（锁定插件版本）。
 * 阅读顺序：
 *   先读 index.html，再读本文件，最后读 src/main.js。
 */

import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'

/*
 * Vue 2 的 ESM 运行时里保留了 `process.env.NODE_ENV` 判断，浏览器没有 process。
 * 正常 Vite 会用 esbuild 的 define 替换它；本机不能 spawn esbuild，所以在 define
 * 插件之前用一个极小的 transform 手动替换。正常电脑上这段也无害（结果相同）。
 */
function replaceNodeEnv() {
  let value = 'production'
  return {
    name: 'replace-node-env',
    enforce: 'pre',
    configResolved(config) {
      value = config.command === 'serve' ? 'development' : 'production'
    },
    transform(code) {
      if (!code.includes('process.env')) return null
      return {
        code: code.replace(/process\.env\.NODE_ENV/g, JSON.stringify(value)),
        map: null
      }
    }
  }
}

export default defineConfig({
  // @impl VUE3-10.2.3 这里印证“Vite 的入口是 index.html”：插件只负责把 .vue 编译成 JS，
  // 真正的 HTML 入口由 Vite 在根目录找 index.html，再由其中 <script type="module"> 拉取 src/main.js。
  plugins: [replaceNodeEnv(), vue()],

  resolve: {
    alias: {
      // 为什么用别名：项目层级是 src/views → src/components，相对路径会出现 ../../；
      // `@/components/AppPanel.vue` 不随文件移动而失效，重构时少改 import。
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },

  server: {
    // 固定 127.0.0.1，避免 Windows 上默认 localhost 解析到 ::1 导致 curl 连不上。
    host: '127.0.0.1',
    port: 5177,
    watch: {
      // 编辑器保存文件时可能先建临时目录再原子替换；Windows 上 watch 这些临时文件会
      // 报 EBUSY 并终止 dev server，所以主动忽略它们（以及构建产物、浏览器临时目录）。
      ignored: ['**/.*.tmpdir/**', '**/.chrome-profile/**', '**/dist/**']
    }
  },

  build: {
    // 本教学项目不生成 sourcemap，产物更小；调试源码请用 npm run dev。
    sourcemap: false,
    // 详情页用了 () => import(...) 懒加载，这里把阈值调低，方便观察 chunk 拆分。
    chunkSizeWarningLimit: 600
  }
})
