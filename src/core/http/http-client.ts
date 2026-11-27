import axios from 'axios';
import type { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { appConfig } from '@/core/config/env';
import { normalizeApiError } from '@/core/http/api-error';
import { authStorage, type StoredSession } from '@/core/storage/auth-storage';

interface RefreshTokenResponse {
    access_token: string;
    refresh_token: string;
}

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
    _retry?: boolean;
}

export interface HttpSessionHooks {
    getSession?: () => StoredSession | null;
    onTokensRefreshed?: (tokens: { accessToken: string; refreshToken: string }) => void;
    onSessionExpired?: () => void;
}

const AUTH_PUBLIC_ROUTES = ['/v1/auth/login', '/v1/auth/register', '/v1/auth/refresh'];

let sessionHooks: HttpSessionHooks = {};
let activeRefreshPromise: Promise<string> | null = null;

/**
 * Permite al store de Pinia suscribirse a rotación y expiración de tokens
 * sin crear dependencias circulares entre http-client y auth.store.
 */
export function registerHttpSessionHooks(hooks: HttpSessionHooks): void {
    sessionHooks = hooks;
}

function getCurrentSession(): StoredSession | null {
    return sessionHooks.getSession?.() ?? authStorage.getSession();
}

function attachBearerToken(config: InternalAxiosRequestConfig, token: string): void {
    if (typeof config.headers?.set === 'function') {
        config.headers.set('Authorization', `Bearer ${token}`);
        return;
    }
    config.headers.Authorization = `Bearer ${token}`;
}

function isAuthEndpoint(url?: string): boolean {
    if (!url) {
        return false;
    }
    return AUTH_PUBLIC_ROUTES.some((route) => url.includes(route));
}

export const httpClient: AxiosInstance = axios.create({
    baseURL: appConfig.apiBaseUrl,
    timeout: 15_000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Cliente separado sin interceptores para evitar recursión infinita si /refresh responde 401
const refreshClient: AxiosInstance = axios.create({
    baseURL: appConfig.apiBaseUrl,
    timeout: 15_000,
    headers: {
        'Content-Type': 'application/json',
    },
});

async function refreshAccessToken(): Promise<string> {
    const session = getCurrentSession();
    if (!session?.refreshToken) {
        throw new Error('No existe refresh token disponible para renovar la sesión.');
    }

    const { data } = await refreshClient.post<RefreshTokenResponse>('/v1/auth/refresh', {
        refresh_token: session.refreshToken,
    });

    const nextSession: StoredSession = {
        ...session,
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
    };

    authStorage.setSession(nextSession);
    sessionHooks.onTokensRefreshed?.({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
    });

    return data.access_token;
}

function getOrCreateRefreshPromise(): Promise<string> {
    if (!activeRefreshPromise) {
        activeRefreshPromise = refreshAccessToken()
            .catch((refreshError: unknown) => {
                authStorage.clearSession();
                sessionHooks.onSessionExpired?.();
                throw normalizeApiError(refreshError);
            })
            .finally(() => {
                activeRefreshPromise = null;
            });
    }

    return activeRefreshPromise;
}

httpClient.interceptors.request.use((config) => {
    if (!isAuthEndpoint(config.url)) {
        const session = getCurrentSession();
        if (session?.accessToken) {
            attachBearerToken(config, session.accessToken);
        }
    }
    return config;
});

httpClient.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
        if (!axios.isAxiosError(error) || !error.config) {
            return Promise.reject(normalizeApiError(error));
        }

        const originalRequest = error.config as RetryableRequestConfig;
        const status = error.response?.status;

        const shouldAttemptRefresh =
            status === 401 &&
            !originalRequest._retry &&
            !isAuthEndpoint(originalRequest.url) &&
            Boolean(getCurrentSession()?.refreshToken);

        if (!shouldAttemptRefresh) {
            return Promise.reject(normalizeApiError(error));
        }

        originalRequest._retry = true;

        try {
            const newAccessToken = await getOrCreateRefreshPromise();
            attachBearerToken(originalRequest, newAccessToken);
            return httpClient(originalRequest);
        } catch (refreshError: unknown) {
            return Promise.reject(normalizeApiError(refreshError));
        }
    },
);