import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { registerHttpSessionHooks } from '@/core/http/http-client';
import {
  authStorage,
  type AuthUser,
  type StoredSession,
} from '@/core/storage/auth-storage';
import { authService } from '@/features/auth/services/auth.service';
import type {
  LoginPayload,
  RegisterPayload,
  RegisterResponse,
} from '@/features/auth/types/auth.types';

export const useAuthStore = defineStore('auth', () => {
  const initialSession = authStorage.getSession();

  const accessToken = ref<string | null>(initialSession?.accessToken ?? null);
  const refreshToken = ref<string | null>(initialSession?.refreshToken ?? null);
  const user = ref<AuthUser | null>(initialSession?.user ?? null);

  const isAuthenticated = computed(() => Boolean(accessToken.value && user.value));
  const isAdmin = computed(() => user.value?.rol === 'admin');

  function getSnapshot(): StoredSession | null {
    if (!accessToken.value || !refreshToken.value || !user.value) {
      return null;
    }
    return {
      accessToken: accessToken.value,
      refreshToken: refreshToken.value,
      user: user.value,
    };
  }

  function applySession(session: StoredSession): void {
    accessToken.value = session.accessToken;
    refreshToken.value = session.refreshToken;
    user.value = session.user;
    authStorage.setSession(session);
  }

  function clearSession(): void {
    accessToken.value = null;
    refreshToken.value = null;
    user.value = null;
    authStorage.clearSession();
  }

  /**
   * Conecta el store reactivo con los hooks de Axios para mantener memoria y
   * storage sincronizados cuando rota el refresh_token o expira la sesión.
   */
  function bindHttpSessionHooks(onExpired?: () => void): void {
    registerHttpSessionHooks({
      getSession: () => getSnapshot(),
      onTokensRefreshed: (tokens) => {
        accessToken.value = tokens.accessToken;
        refreshToken.value = tokens.refreshToken;
      },
      onSessionExpired: () => {
        clearSession();
        onExpired?.();
      },
    });
  }

  async function login(payload: LoginPayload): Promise<AuthUser> {
    const response = await authService.login({
      email: payload.email.trim(),
      password: payload.password,
    });

    applySession({
      accessToken: response.access_token,
      refreshToken: response.refresh_token,
      user: response.usuario,
    });

    return response.usuario;
  }

  async function register(payload: RegisterPayload): Promise<RegisterResponse> {
    return authService.register({
      nombre: payload.nombre.trim(),
      email: payload.email.trim(),
      password: payload.password,
    });
  }

  function logout(): void {
    clearSession();
  }

  return {
    accessToken,
    refreshToken,
    user,
    isAuthenticated,
    isAdmin,
    bindHttpSessionHooks,
    login,
    register,
    logout,
    clearSession,
  };
});
