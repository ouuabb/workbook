import { createRouter, createWebHistory } from 'vue-router'
import Playground from './views/Playground.vue'

// 只保留一个练习入口；学 Router 时，在这里加自己的页面。
export default createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'playground',
      component: Playground
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/'
    }
  ]
})
