import Vuex from 'vuex';
import Vue from 'vue';
// import { CHINESE, ENGLISH } from './constant';

Vue.use(Vuex)

const store = new Vuex.Store({
  state: {
    condition: null,
    activeMenu: "/",
    // lang: CHINESE,
  },
  getters: {
    
  },

  mutations: {
    UPDATE_CONDITION(state, newCondition) {
      state.condition = newCondition;
    },
    UPDATE_ACTIVE_MENU(state, newActiveMenu) {
      state.activeMenu = newActiveMenu;
    },
    // UPDATE_LANG(state) {
    //   if (state.lang === CHINESE) 
    //     state.lang = ENGLISH;
    //   else 
    //     state.lang = CHINESE;
    // }
  },
  actions: {

  },
})

export default store