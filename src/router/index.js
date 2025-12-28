import Vue from 'vue'
import VueRouter from 'vue-router'
// import Home from '@/views/Home'
// import VisualBoard from '@/views/VisualBoard';
// import NotFound from '@/views/NotFound'

const Home = () => import('@/views/Home')
const VisualBoard = () => import('@/views/VisualBoard')
const NotFound = () => import('@/views/NotFound')

Vue.use(VueRouter)

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/visual',
    name: 'visual',
    component: VisualBoard,
  },
  {
    path: '*',
    name: 'NotFound',
    component: NotFound
  }
]

const router = new VueRouter({
  mode: 'history',
  base: '/',
  routes
})

export default router
