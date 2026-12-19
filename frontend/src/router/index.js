
import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import QuizView from '../views/QuizView.vue'
import SpecializationView from '../views/SpecializationView.vue'
import LearningView from '../views/LearningView.vue'
import ResultsView from '../views/ResultsView.vue'
import SpecializationsView from '../views/SpecializationsView.vue'
import LoginView from '../views/LoginView.vue'
import RegisterView from '../views/RegisterView.vue'

import {
  isAuthenticated,
  getQuizAttempts
} from '../http-client'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView
    },
    {
      path: '/register',
      name: 'register',
      component: RegisterView
    },
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { requiresAuth: true }
    },
    {
      path: '/quiz',
      name: 'quiz',
      component: QuizView,
      meta: { requiresAuth: true }
    },
    {
      path: '/specializations',
      name: 'specializations',
      component: SpecializationsView,
      meta: { requiresAuth: true }
    },
    {
      path: '/specializations/:slug',
      name: 'specialization-details',
      component: SpecializationView,
      meta: { requiresAuth: true },
      children: [
        {
          path: 'learning',
          name: 'specialization-learning',
          component: LearningView
        }
      ]
    },
    {
      path: '/results',
      name: 'results',
      component: ResultsView,
      meta: { requiresAuth: true },

      // Check saved quiz attempts from the backend
      beforeEnter: async () => {
        try {
          const response = await getQuizAttempts()

          const attempts = Array.isArray(response?.attempts)
            ? response.attempts
            : []

          if (attempts.length > 0) {
            return true
          }

          return { name: 'quiz' }
        } catch (error) {
          console.error('Failed to verify quiz attempts:', error)

          return { name: 'quiz' }
        }
      }
    }
  ]
})

// Authentication Guard
router.beforeEach((to) => {
  const authenticated = isAuthenticated()

  if (
    to.matched.some(route => route.meta.requiresAuth) &&
    !authenticated
  ) {
    return { name: 'login' }
  }

  return true
})

export default router
