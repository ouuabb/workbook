import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ItemView from '../views/ItemView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/items/:id',
    name: 'item',
    component: ItemView,
    // TODO: 增加 props: true，把 params.id 作为 props 传给 ItemView
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
