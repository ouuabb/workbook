import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue2'

// 最小 Vue 2 练习环境；不引 UI 库，避免把注意力从知识点上移开。
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5172,
    strictPort: true
  }
})
