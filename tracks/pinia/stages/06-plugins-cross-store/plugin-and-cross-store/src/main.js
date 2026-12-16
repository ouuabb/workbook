import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createLogPlugin } from './plugins/log'

const app = createApp(App)
const pinia = createPinia()

// 插件必须在 store 第一次被使用之前注册
pinia.use(createLogPlugin())
app.use(pinia)
app.mount('#app')
