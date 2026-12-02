import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import pinia from './stores'
import './styles.css'

// 练习代码统一放进口 src/views/Playground.vue，路由已经指向它。
createApp(App).use(pinia).use(router).mount('#app')
