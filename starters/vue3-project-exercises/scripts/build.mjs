#!/usr/bin/env node
/**
 * scripts/build.mjs —— 生产构建入口
 *
 * 为什么不用 `vite build` 直接跑：
 *   本机环境在受限沙箱里运行 Node，子进程无法创建匿名管道（spawn EPERM），
 *   而 `vite build` 启动时要先用 esbuild 打包 vite.config.js，esbuild 又必须
 *   通过 stdin/stdout 管道与子进程通信，于是必然失败。
 *   这里改用 Vite 的编程式 API 并传 `configFile: false`，把 config 内容内联，
 *   从而跳过「esbuild 打包配置文件」这一步；配置项与 vite.config.js 保持一致。
 *
 * 用法：node scripts/build.mjs（npm run build 也指向这里）
 */

import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueFlagsPlugin from './vue-flags-plugin.mjs'

const root = fileURLToPath(new URL('..', import.meta.url))

await build({
  root,
  mode: 'production',
  // 关键：不让 Vite 去加载 vite.config.js（那一步会调 esbuild）
  configFile: false,
  plugins: [vueFlagsPlugin({ mode: 'production', isBuild: true }), vue()],
  resolve: {
    alias: { '@': resolve(root, 'src') },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // esnext 时 Vite 不会再用 esbuild 做语法降级；教学项目不需要兼容老浏览器
    target: 'esnext',
    // 关掉 esbuild 的压缩与 CSS 压缩，纯 Rollup 输出
    minify: false,
    cssMinify: false,
    sourcemap: false,
  },
})
