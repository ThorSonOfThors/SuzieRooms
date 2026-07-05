// router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../supabase/client' // Adjust path to your supabase client

import HomeView from '@/views/HomeView.vue'
import RoomsView from '@/views/RoomsView.vue'
import ReservationsView from '@/views/ReservationsView.vue'
import AdminView from '@/views/AdminView.vue'
import LoginView from '@/views/LoginView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import RoomDetail from '@/components/RoomDetail.vue'

const router = createRouter({
    history: createWebHistory(import.meta.env.BASE_URL),
    routes: [
        {
            path: '/',
            name: 'home',
            component: HomeView,
            meta: { requiresAuth: false, requiresAdmin: false }
        },
        {
            path: '/rooms',
            name: 'rooms',
            component: RoomsView,
            meta: { requiresAuth: false, requiresAdmin: false }
        },
        {
            path: '/room/:id',
            name: 'RoomDetail',
            component: RoomDetail,
            props: true,
            meta: { requiresAuth: false, requiresAdmin: false }
        },
        {
            path: '/reservation/:id',
            name: 'Reservation',
            component: ReservationsView,
            meta: { requiresAuth: true, requiresAdmin: false }
        },
        {
            path: '/reservations',
            name: 'reservations',
            component: ReservationsView,
            meta: { requiresAuth: true, requiresAdmin: false }
        },
        {
            path: '/admin',
            name: 'admin',
            component: AdminView,
            meta: { requiresAuth: false, requiresAdmin: false }
        },
        {
            path: '/login',
            name: 'login',
            component: LoginView,
            meta: { requiresAuth: false, requiresAdmin: false }
        },
        {
            path: '/:pathMatch(.*)*',
            name: 'notfound',
            component: NotFoundView,
            meta: { requiresAuth: false, requiresAdmin: false }
        }
    ]
})

// Navigation Guard
router.beforeEach(async (to, from, next) => {
    // Get current user
    const { data: { user } } = await supabase.auth.getUser()
    const isAuthenticated = !!user
    const isAdmin = user?.email === 'admin@example.com' // Change this to your admin email

    // Check if route requires authentication
    if (to.meta.requiresAuth && !isAuthenticated) {
        // Redirect to login page
        next({
            path: '/login',
            query: { redirect: to.fullPath }
        })
        return
    }

    // Check if route requires admin access
    if (to.meta.requiresAdmin && !isAdmin) {
        // Redirect to home page if not admin
        next('/')
        return
    }

    // If authenticated and trying to access login page, redirect to home
    if (isAuthenticated && to.path === '/login') {
        next('/')
        return
    }

    // Allow navigation
    next()
})

export default router