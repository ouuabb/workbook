import Vue from 'vue'
import App from './App.vue'
import './style.css'

// TODO 1：引入 ./plugins/notify，并在 new Vue 之前调用 Vue.use(notify, { prefix: '[vue2-practice]' })

Vue.config.productionTip = false

new Vue({
  render: (h) => h(App),
}).$mount('#app')
