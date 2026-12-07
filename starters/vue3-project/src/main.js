import { createApp } from 'vue'
import App from './App.vue'
import './styles.css'

// 整个项目的入口：只挂载根组件。
// Router 与 Pinia 属于另外两条练习线，本项目只练 Vue 3 核心。
createApp(App).mount('#app')
