import type { Pinia } from 'pinia';
import {
  createRouter,
  createWebHistory,
  type Router,
  type RouterHistory,
  type RouteRecordRaw,
} from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.store';

declare module 'vue-router' {
  interface RouteMeta {
    requiresAuth?: boolean;
    guestOnly?: boolean;
    title?: string;
  }
}

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/exchange',
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/features/auth/views/LoginView.vue'),
    meta: {
      guestOnly: true,
      title: 'Iniciar sesión | Kambista',
    },
  },
  {
    path: '/register',
    name: 'register',
    component: () => import('@/features/auth/views/RegisterView.vue'),
    meta: {
      guestOnly: true,
      title: 'Registro | Kambista',
    },
  },
  {
    path: '/exchange',
    name: 'exchange',
    component: () => import('@/features/exchange/views/ExchangeView.vue'),
    meta: {
      requiresAuth: true,
      title: 'Cambiar divisas | Kambista',
    },
  },
  {
    path: '/history',
    name: 'history',
    component: () => import('@/features/history/views/HistoryView.vue'),
    meta: {
      requiresAuth: true,
      title: 'Historial | Kambista',
    },
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/exchange',
  },
];

export function createAppRouter(
  history: RouterHistory = createWebHistory(),
  pinia?: Pinia,
): Router {
  const router = createRouter({
    history,
    routes,
  });

  router.beforeEach((to) => {
    const authStore = useAuthStore(pinia);

    if (to.meta.requiresAuth && !authStore.isAuthenticated) {
      return {
        name: 'login',
        query: { redirect: to.fullPath },
      };
    }

    if (to.meta.guestOnly && authStore.isAuthenticated) {
      return { name: 'exchange' };
    }

    return true;
  });

  router.afterEach((to) => {
    if (typeof document !== 'undefined' && to.meta.title) {
      document.title = to.meta.title;
    }
  });

  return router;
}
