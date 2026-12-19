import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ItemView from '../views/ItemView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/items/:id', name: 'item', component: ItemView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
