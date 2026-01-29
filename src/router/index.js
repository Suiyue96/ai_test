import Vue from 'vue'
import Router from 'vue-router'

import PresetDet from '@/views/PresetDet.vue'

Vue.use(Router)

export default new Router({
  mode: 'hash',
  routes: [
    { path: '/', redirect: '/preset-det' },
    { path: '/preset-det', name: 'PresetDet', component: PresetDet }
  ]
})

