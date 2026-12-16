import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import { createPersistPlugin } from './plugins/persist'

const app = createApp(App)
const pinia = createPinia()

// TODO（PINIA-6.2）：确认插件注册发生在任何 store 被使用之前
pinia.use(createPersistPlugin())
app.use(pinia)
app.mount('#app')
