import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LayoutView from '../views/LayoutView.vue'
import SidebarView from '../views/SidebarView.vue'
import FooterView from '../views/FooterView.vue'
import SettingsView from '../views/SettingsView.vue'
import SettingsGeneralView from '../views/SettingsGeneralView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/layout',
    name: 'layout',
    components: {
      default: LayoutView,
      // TODO: 在这里补上 sidebar: SidebarView 与 footer: FooterView。
    },
  },
  {
    path: '/settings',
    name: 'settings',
    component: SettingsView,
    children: [
      // TODO: 添加相对子路由 general，name 为 settings-general，组件为 SettingsGeneralView。
    ],
  },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
