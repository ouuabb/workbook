/**
 * 阶段 01-shell · 应用外壳与入口
 *
 * 本文件职责：项目入口：创建应用，先安装 Pinia 再安装 Router。
 * 本阶段目标：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。
 * 关键知识点：createApp、Pinia 与 Router 的安装顺序、provide / inject、RouterLink / RouterView
 * 阅读顺序：src/main.js → src/App.vue → src/styles.css
 *
 * 阅读提示：先看阶段 README，再顺着本文件的注释和数据流读；不要只看最后的模板。
 */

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
