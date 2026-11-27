import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { authStorage, type StoredSession } from '@/core/storage/auth-storage';
import { authService } from '@/features/auth/services/auth.service';
import { useAuthStore } from '@/features/auth/stores/auth.store';

const MOCK_SESSION: StoredSession = {
  accessToken: 'access-123',
  refreshToken: 'refresh-123',
  user: {
    id: 'user-1',
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    rol: 'user',
  },
};

describe('useAuthStore', () => {
  beforeEach(() => {
    localStorage.clear();
    setActivePinia(createPinia());
  });

  it('hidrata el estado inicial desde authStorage cuando existe sesión previa', () => {
    authStorage.setSession({
      ...MOCK_SESSION,
      user: { ...MOCK_SESSION.user, rol: 'admin' },
    });

    const store = useAuthStore();

    expect(store.isAuthenticated).toBe(true);
    expect(store.isAdmin).toBe(true);
    expect(store.user?.email).toBe('juan@example.com');
  });

  it('persiste sesión en Pinia y authStorage al iniciar sesión', async () => {
    const loginSpy = vi.spyOn(authService, 'login').mockResolvedValue({
      access_token: 'jwt-access',
      refresh_token: 'jwt-refresh',
      usuario: MOCK_SESSION.user,
    });

    const store = useAuthStore();
    await store.login({ email: '  juan@example.com ', password: 'password123' });

    expect(loginSpy).toHaveBeenCalledWith({
      email: 'juan@example.com',
      password: 'password123',
    });
    expect(store.isAuthenticated).toBe(true);
    expect(store.isAdmin).toBe(false);
    expect(authStorage.getSession()).toEqual({
      accessToken: 'jwt-access',
      refreshToken: 'jwt-refresh',
      user: MOCK_SESSION.user,
    });
  });

  it('delega el registro sin crear sesión automática', async () => {
    const registerSpy = vi.spyOn(authService, 'register').mockResolvedValue(MOCK_SESSION.user);

    const store = useAuthStore();
    const created = await store.register({
      nombre: ' Juan Pérez ',
      email: ' juan@example.com ',
      password: 'password123',
    });

    expect(registerSpy).toHaveBeenCalledWith({
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      password: 'password123',
    });
    expect(created.id).toBe('user-1');
    expect(store.isAuthenticated).toBe(false);
  });

  it('limpia estado reactivo y storage al cerrar sesión', () => {
    authStorage.setSession(MOCK_SESSION);
    const store = useAuthStore();

    store.logout();

    expect(store.isAuthenticated).toBe(false);
    expect(store.user).toBeNull();
    expect(authStorage.getSession()).toBeNull();
  });
});
