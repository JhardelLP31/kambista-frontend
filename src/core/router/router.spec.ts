import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import { createAppRouter } from '@/core/router';
import { authStorage } from '@/core/storage/auth-storage';

describe('Router Guards', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('redirige a /login con query redirect cuando un usuario sin sesión intenta entrar a /exchange o /history', async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createAppRouter(createMemoryHistory(), pinia);

    await router.push('/history');
    await router.isReady();

    expect(router.currentRoute.value.name).toBe('login');
    expect(router.currentRoute.value.query.redirect).toBe('/history');
  });

  it('redirige a /exchange si un usuario ya autenticado intenta visitar /login o /register', async () => {
    authStorage.setSession({
      accessToken: 'jwt-token',
      refreshToken: 'jwt-refresh',
      user: {
        id: 'u-1',
        nombre: 'Ana Torres',
        email: 'ana@example.com',
        rol: 'user',
      },
    });

    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createAppRouter(createMemoryHistory(), pinia);

    await router.push('/login');
    await router.isReady();
    expect(router.currentRoute.value.name).toBe('exchange');

    await router.push('/register');
    expect(router.currentRoute.value.name).toBe('exchange');
  });

  it('permite acceder a rutas protegidas cuando la sesión está activa', async () => {
    authStorage.setSession({
      accessToken: 'jwt-token',
      refreshToken: 'jwt-refresh',
      user: {
        id: 'u-1',
        nombre: 'Ana Torres',
        email: 'ana@example.com',
        rol: 'admin',
      },
    });

    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createAppRouter(createMemoryHistory(), pinia);

    await router.push('/history');
    await router.isReady();

    expect(router.currentRoute.value.name).toBe('history');
  });
});
