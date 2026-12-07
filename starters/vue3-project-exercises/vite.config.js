import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// 参考版固定使用 5175，练习版使用 5176。
export default defineConfig({
  plugins: [vue()],
  server: {
    host: '127.0.0.1',
    port: 5176,
    strictPort: true,
  },
})
