import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './styles.css'

// 练习代码统一放进口 src/views/Playground.vue，路由已经指向它。
new Vue({
  router,
  store,
  render: (h) => h(App)
}).$mount('#app')
