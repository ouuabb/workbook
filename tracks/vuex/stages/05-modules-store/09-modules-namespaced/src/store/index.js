import Vue from 'vue'
import Vuex from 'vuex'
import cart from './modules/cart'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {},
  getters: {
    // TODO: 通过 rootGetters['cart/count'] 返回购物车商品总数
    totalItems: (state, getters, rootState, rootGetters) => 0,
  },
  modules: {
    cart,
  },
})
