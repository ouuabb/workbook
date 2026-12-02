import Vue from 'vue'
import VueRouter from 'vue-router'
import Playground from './views/Playground.vue'

Vue.use(VueRouter)

// 只保留一个练习入口；学 Router 时，在这里加自己的页面。
export default new VueRouter({
  mode: 'history',
  routes: [
    {
      path: '/',
      name: 'playground',
      component: Playground
    },
    {
      path: '*',
      redirect: '/'
    }
  ]
})
