import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'

const app = createApp(App)

// TODO（PINIA-1.2）：创建 Pinia 实例并在挂载前安装到应用
// 提示：先 const pinia = createPinia()，再 app.use(pinia)
// 完成后页面才会从“尚未安装 Pinia”变成显示当前主题

app.mount('#app')
