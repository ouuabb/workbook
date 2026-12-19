import Vue from 'vue'
import App from './App.vue'
import store from './store'

// Vue 2 入口：把 store 注入根实例，组件里通过 this.$store 访问
new Vue({
  store,
  render: (h) => h(App),
}).$mount('#app')
