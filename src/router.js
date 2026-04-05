import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from './stores/authStore';

import LoginForm from './components/LoginForm.vue';
import RegisterForm from './components/RegisterForm.vue';
import Dashboard from './components/Dashboard.vue';
import LeaderboardView from './views/LeaderboardView.vue';
import ProfileView from './views/ProfileView.vue';
import AdminView from './views/AdminView.vue';
import SavesPage from './components/SavesPage.vue';
import GameShell from './components/GameShell.vue';
import NotFound from './components/NotFound.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: LoginForm,
    meta: { requiresAuth: false, title: 'Login' },
  },
  {
    path: '/register',
    name: 'Register',
    component: RegisterForm,
    meta: { requiresAuth: false, title: 'Register' },
  },
  {
    path: '/',
    component: GameShell,
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: Dashboard,
        meta: { requiresAuth: true, title: 'Dashboard' },
      },
      {
        path: 'leaderboard',
        name: 'Leaderboard',
        component: LeaderboardView,
        meta: { requiresAuth: false, title: 'Leaderboard' },
      },
      {
        path: 'saves',
        name: 'Saves',
        component: SavesPage,
        meta: { requiresAuth: true, title: 'Saves' },
      },
      {
        path: 'profile',
        name: 'Profile',
        component: ProfileView,
        meta: { requiresAuth: true, title: 'Profile' },
      },
      {
        path: 'admin',
        name: 'Admin',
        component: AdminView,
        meta: { requiresAuth: true, requiresAdmin: true, title: 'Admin Panel' },
      },
      {
        path: 'account',
        redirect: '/profile',
      },
      {
        path: 'leaderboards',
        redirect: '/leaderboard',
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: { title: 'Page Not Found' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

// Navigation guard for auth protection
router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth);
  const requiresAdmin = to.matched.some((record) => record.meta.requiresAdmin);

  // Update page title
  document.title = `${to.meta.title || 'Control Center'} | Fragment`;

  // If route requires auth and user is not logged in, redirect to login
  if (requiresAuth && !isAuthenticated) {
    next('/login');
    return;
  }

  if (requiresAdmin && !authStore.isAdmin) {
    next('/dashboard');
    return;
  }

  // If user is logged in and trying to access login/register, redirect to dashboard
  if (isAuthenticated && (to.path === '/login' || to.path === '/register')) {
    next('/dashboard');
    return;
  }

  next();
});

export default router;
