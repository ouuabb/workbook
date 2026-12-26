import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

const app = createApp(App)

// TODO 4：定义插件，在 install 中给 app 的全局属性 $appName 写入 'Vue 3 背诵卡'；
// 用 app.use 安装插件，再把应用挂载到 #app
