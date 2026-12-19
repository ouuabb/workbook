import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import RequestDetailView from '../views/RequestDetailView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/collections/:collectionId/requests/:requestId',
    name: 'request-detail',
    component: RequestDetailView,
    // TODO: 用函数形式 props 同时传入 params 与 query：
    // props: (route) => ({ collectionId: route.params.collectionId, requestId: route.params.requestId, from: route.query.from })
    props: () => ({}),
  },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
