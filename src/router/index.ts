import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior() {
    return { top: 0 }
  },
  routes: [
    // Public site (navbar + footer)
    {
      path: '/',
      name: 'home',
      component: () => import('@/views/public/HomeView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/quartos',
      name: 'rooms',
      component: () => import('@/views/public/RoomsView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/quartos/:slug',
      name: 'room-detail',
      component: () => import('@/views/public/RoomDetailView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/comodidades',
      name: 'amenities',
      component: () => import('@/views/public/AmenitiesView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/public/AboutView.vue'),
      meta: { layout: 'public' },
    },
    {
      path: '/contato',
      name: 'contact',
      component: () => import('@/views/public/ContactView.vue'),
      meta: { layout: 'public' },
    },

    // Auth (blank layout)
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/public/LoginView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/registro',
      name: 'register',
      component: () => import('@/views/public/RegisterView.vue'),
      meta: { layout: 'blank' },
    },
    {
      path: '/esqueci-senha',
      name: 'forgot-password',
      component: () => import('@/views/public/ForgotPasswordView.vue'),
      meta: { layout: 'blank' },
    },

    // App (guarded, sidebar layout)
    {
      path: '/app',
      name: 'dashboard',
      component: () => import('@/views/app/DashboardView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/reservas',
      name: 'app-reservations',
      component: () => import('@/views/app/ReservationsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/mapa',
      name: 'app-roommap',
      component: () => import('@/views/app/RoomMapView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/checkin',
      name: 'app-checkin',
      component: () => import('@/views/app/CheckinView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/hospedes',
      name: 'app-guests',
      component: () => import('@/views/app/GuestsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/tarifas',
      name: 'app-rates',
      component: () => import('@/views/app/RatesView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },
    {
      path: '/app/configuracoes',
      name: 'app-settings',
      component: () => import('@/views/app/SettingsView.vue'),
      meta: { layout: 'app', requiresAuth: true },
    },

    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/app/NotFoundView.vue'),
      meta: { layout: 'blank' },
    },
  ],
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    next({ name: 'login', query: { redirect: to.fullPath } })
  } else {
    next()
  }
})

export default router
