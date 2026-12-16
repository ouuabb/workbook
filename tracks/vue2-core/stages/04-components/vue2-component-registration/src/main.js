import Vue from 'vue'
import App from './App.vue'
import './style.css'

// TODO：导入 MyButton.vue，并全局注册为 AppButton 组件：
// import MyButton from './MyButton.vue'
// Vue.component('AppButton', MyButton)

new Vue({ render: (h) => h(App) }).$mount('#app')
