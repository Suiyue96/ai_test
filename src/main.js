import Vue from 'vue'
import App from './App.vue'
import router from './router'

import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'

import './styles/global.css'

import { http } from './services/http'
import './mock/setup'

Vue.config.productionTip = false

Vue.use(ElementUI, { size: 'small' })

Vue.prototype.$http = http

new Vue({
  router,
  render: (h) => h(App)
}).$mount('#app')

