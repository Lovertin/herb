import Vue from 'vue'
import App from './App.vue'
// import ElementUI from 'element-ui'
import '@/plugins/element';
import router from '@/router'
import store from '@/store'
import 'element-ui/lib/theme-chalk/index.css'
import './assets/font/iconfont.css';
import 'xe-utils'

const EventBus=new Vue()
Vue.prototype.$bus=EventBus
Vue.config.productionTip = false;

Vue.prototype.$bus = new Vue();
Vue.prototype.$handleError = (err) => {
  console.log(err);
}

// Vue.use(ElementUI);

String.prototype.hashCode = function () {
  let hash = 0;
  if (this.length == 0) return hash;
  for (let i = 0; i < this.length; i++) {
    let char = this.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32bit integer
  }
  return Math.abs(hash);
}

new Vue({
  router,
  store,
  render: h => h(App),
}).$mount('#app')
