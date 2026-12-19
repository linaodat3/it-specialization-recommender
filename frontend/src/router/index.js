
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
      meta: { requiresAuth: true },

      // Quiz can only be opened after clicking Start Quiz.
      beforeEnter: () => {
        const accessGranted =
          sessionStorage.getItem('quizStarted') === 'true'

        if (!accessGranted) {
          return {
            name: 'home',
            hash: '#start'
          }
        }

        // Consume the one-time permission.
        sessionStorage.removeItem('quizStarted')

        return true
      }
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

      beforeEnter: async () => {
        try {
          const response = await getQuizAttempts()

          const attempts = Array.isArray(response?.attempts)
            ? response.attempts
            : []

          if (attempts.length > 0) {
            return true
          }

          return {
            name: 'home',
            hash: '#start'
          }
        } catch (error) {
          console.error('Failed to verify quiz attempts:', error)

          return {
            name: 'home',
            hash: '#start'
          }
        }
      }
    }
  ]
})

// Authentication and navigation protection
router.beforeEach((to) => {
  if (
    to.matched.some(route => route.meta.requiresAuth) &&
    !isAuthenticated()
  ) {
    return { name: 'login' }
  }

  return true
})

export default router
