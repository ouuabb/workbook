import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router/index.js'
import { persistedState } from './stores/index.js'
import './styles.css'

// Pinia 是 Vue 3 的状态容器。先安装 Pinia，再安装 Router。
// Router 的守卫会读取 session store，因此顺序不能反过来。
const pinia = createPinia()
pinia.use(persistedState)

const app = createApp(App)
app.use(pinia)
app.use(router)
app.mount('#app')
