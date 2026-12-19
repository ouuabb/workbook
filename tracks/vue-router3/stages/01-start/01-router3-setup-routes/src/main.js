import Vue from 'vue'
import VueRouter from 'vue-router'
import App from './App.vue'
import router from './router'

// Vue Router 3 是 Vue 2 插件：必须先安装，再把 router 实例交给根实例。
Vue.use(VueRouter)

new Vue({
  router,
  render: (h) => h(App),
}).$mount('#app')
