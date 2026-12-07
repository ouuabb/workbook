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

/*
 * 练习指导 · 阶段 01（启动顺序）
 *
 * 本文件练什么：把一份 Vue 应用从 createApp 到挂载拆成 4 步，理解每步装了什么。
 * 输入：App 根组件、pinia 实例、router 实例；输出：挂到 #app 上的应用。
 *
 * 这 4 步各自的职责：
 *   1. createApp(App)：创建应用实例，此时还没挂载，模板不会渲染；
 *   2. app.use(pinia)：安装 Pinia，之后任何 useXxxStore() 才能拿到 active pinia；
 *   3. app.use(router)：安装路由，会触发一次初始导航，守卫在这一步之后开始跑；
 *   4. app.mount('#app')：把根组件渲染进 index.html 的 #app。
 *
 * 验收：
 *   - npm run dev 后打开 http://127.0.0.1:5176/，能看到导航和“请求工作台”页头；
 *   - 控制台没有 “getActivePinia was called with no active Pinia”；
 *   - 刷新 /settings/general，页面仍能渲染（History 模式回退由 Vite 处理）。
 *
 * 常见错误：
 *   - 把 app.use(router) 写在 app.use(pinia) 前面：首次导航时 beforeEach 里 useCollectionsStore() 报错；
 *   - 忘了 app.mount，页面全白但控制台无报错；
 *   - 在 main.js 里 import 某个 store 并在模块顶层调用 useXxxStore()（此时 pinia 还没安装）。
 *
 * 参考版：starters/vue3-project/src/main.js
 * 本阶段不改这里，只要能口述顺序和原因。
 */
