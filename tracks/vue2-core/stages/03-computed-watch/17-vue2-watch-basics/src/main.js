import Vue from 'vue'
import App from './App.vue'
import './style.css'

// Vue 2 入口：用根实例渲染 App
new Vue({
  render: (h) => h(App),
}).$mount('#app')
