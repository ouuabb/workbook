import { createApp } from 'vue'
import { pinia } from './stages/08-settings/pinia.js'
import router from './stages/09-router/index.js'
import App from './stages/01-shell/App.vue'
import './styles.css'

// 注意顺序：先安装 Pinia，再安装 Router。
// 路由守卫里会读取 store，如果反过来，首次导航时 active pinia 还不存在。
const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')
