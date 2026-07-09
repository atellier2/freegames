import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '../views/Home.vue'

const router = createRouter({
  history: createWebHashHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: Home,
    },
    {
      path: '/jeu/sudoku',
      name: 'sudoku',
      component: () => import('../views/Sudoku.vue'),
    },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
