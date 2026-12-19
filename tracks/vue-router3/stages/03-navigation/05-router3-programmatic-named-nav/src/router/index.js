import VueRouter from 'vue-router'
import HomeView from '../views/HomeView.vue'
import CollectionDetailView from '../views/CollectionDetailView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  {
    path: '/collections/:collectionId',
    name: 'collection-detail',
    component: CollectionDetailView,
    props: true,
  },
]

const router = new VueRouter({
  mode: 'history',
  routes,
})

export default router
