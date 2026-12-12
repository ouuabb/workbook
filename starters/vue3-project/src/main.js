/**
 * src/main.js —— 应用入口
 *
 * 1. 本文件教什么
 *    一个 Vue 应用从 HTML 到页面的完整启动链路：
 *    index.html 里的 <script type="module" src="/src/main.js"> → createApp(App) →
 *    安装插件（pinia、router）→ mount('#app')。
 * 2. 这些 API 的最小用法
 *    createApp(App).use(pinia).use(router).mount('#app')
 * 3. 本文件在数据流里起什么作用
 *    它是所有全局单例的装配处：pinia 必须在 router 之前安装（路由守卫里会取 store），
 *    router 必须在 mount 之前安装（首屏才能按 URL 渲染正确页面）。
 * 4. 常见错误
 *    - 先 use(router) 再 use(pinia)：守卫里调用 useXxxStore() 会因为 activePinia 为空而报错。
 *    - 忘记 import './styles.css'：所有 CSS 变量和布局都丢失，页面变成裸 HTML。
 *    - 在 main.js 里写业务逻辑：入口只做装配，业务都在 view/store 里。
 * 5. 相关文件
 *    ../index.html（真正的入口文件）、./App.vue、./router/index.js、./stores/index.js、./styles.css
 * 6. 阅读顺序
 *    先看 index.html 的 script 标签，再回来从上往下读这 10 行装配代码。
 */
import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { pinia } from './stores'
import './styles.css'

/**
 * @impl VUE3-10.2.3 这里实现了 Vite 项目入口的装配：浏览器先加载 index.html，它用
 * <script type="module" src="/src/main.js"> 把 ESM 交给 Vite；Vite 开发期按需编译、构建期
 * 打包成静态资源。createApp(App) 创建应用实例，use() 依次装上 pinia 与 router，
 * 最后 mount('#app') 把组件树渲染进 index.html 里的 <div id="app">。
 */
const app = createApp(App)

// 顺序不能反：路由守卫里要用 store。
app.use(pinia)
app.use(router)

// 开发期把 app 挂到 window 上，方便在控制台里手动检查 store（生产构建会没有这一步）。
if (import.meta.env.DEV) {
  window.__APP__ = app
}

app.mount('#app')
