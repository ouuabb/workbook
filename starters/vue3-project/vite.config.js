import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 参考版固定 5175，练习版固定 5176。两个项目可以同时运行。
export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5175,
    strictPort: true,
  },
})
