import type { AxiosAdapter, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { StoredSession } from '@/core/storage/auth-storage';

const INITIAL_SESSION: StoredSession = {
  accessToken: 'expired-access-token',
  refreshToken: 'valid-refresh-token',
  user: {
    id: 'user-1',
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    rol: 'user',
  },
};

async function setupHttpClientTest(adapterImpl: AxiosAdapter) {
  vi.resetModules();

  const axiosModule = await import('axios');
  axiosModule.default.defaults.adapter = adapterImpl;

  const [{ httpClient, registerHttpSessionHooks }, { ApiError }, { authStorage }] =
    await Promise.all([
      import('@/core/http/http-client'),
      import('@/core/http/api-error'),
      import('@/core/storage/auth-storage'),
    ]);

  return {
    httpClient,
    registerHttpSessionHooks,
    ApiError,
    authStorage,
    AxiosError: axiosModule.AxiosError,
    AxiosHeaders: axiosModule.AxiosHeaders,
  };
}

describe('httpClient', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('adjunta Authorization Bearer en rutas privadas y lo omite en rutas de auth', async () => {
    const authHeadersSeen: Record<string, string | undefined> = {};

    const { httpClient, authStorage, AxiosHeaders } = await setupHttpClientTest(async (config) => {
      authHeadersSeen[config.url ?? ''] = config.headers.get('Authorization')?.toString();
      return {
        data: { ok: true },
        status: 200,
        statusText: 'OK',
        headers: new AxiosHeaders(),
        config,
      } as AxiosResponse;
    });

    authStorage.setSession(INITIAL_SESSION);

    await httpClient.get('/v1/exchange-rate/latest');
    await httpClient.post('/v1/auth/login', { email: 'a@b.com', password: 'secret' });

    expect(authHeadersSeen['/v1/exchange-rate/latest']).toBe('Bearer expired-access-token');
    expect(authHeadersSeen['/v1/auth/login']).toBeUndefined();
  });

  it('refresca una sola vez (single-flight) cuando dos peticiones concurrentes reciben 401', async () => {
    let refreshCalls = 0;
    const onTokensRefreshed = vi.fn();

    const { httpClient, registerHttpSessionHooks, authStorage, AxiosError, AxiosHeaders } =
      await setupHttpClientTest(async (config: InternalAxiosRequestConfig) => {
        if (config.url === '/v1/auth/refresh') {
          refreshCalls += 1;
          await new Promise((resolve) => setTimeout(resolve, 15));
          return {
            data: {
              access_token: 'new-access-token',
              refresh_token: 'new-refresh-token',
            },
            status: 200,
            statusText: 'OK',
            headers: new AxiosHeaders(),
            config,
          } as AxiosResponse;
        }

        const authHeader = config.headers.get('Authorization')?.toString();
        if (authHeader !== 'Bearer new-access-token') {
          const response: AxiosResponse = {
            data: { statusCode: 401, error: 'UNAUTHORIZED', message: 'Token expirado' },
            status: 401,
            statusText: 'Unauthorized',
            headers: new AxiosHeaders(),
            config,
          };
          throw new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, null, response);
        }

        return {
          data: { endpoint: config.url },
          status: 200,
          statusText: 'OK',
          headers: new AxiosHeaders(),
          config,
        } as AxiosResponse;
      });

    authStorage.setSession(INITIAL_SESSION);
    registerHttpSessionHooks({ onTokensRefreshed });

    const [resA, resB] = await Promise.all([
      httpClient.get('/v1/exchange-rate/latest'),
      httpClient.get('/v1/transactions/history'),
    ]);

    expect(refreshCalls).toBe(1);
    expect(resA.data).toEqual({ endpoint: '/v1/exchange-rate/latest' });
    expect(resB.data).toEqual({ endpoint: '/v1/transactions/history' });
    expect(onTokensRefreshed).toHaveBeenCalledWith({
      accessToken: 'new-access-token',
      refreshToken: 'new-refresh-token',
    });
    expect(authStorage.getSession()?.refreshToken).toBe('new-refresh-token');
  });

  it('limpia sesión y notifica onSessionExpired cuando /refresh también responde 401', async () => {
    const onSessionExpired = vi.fn();

    const { httpClient, registerHttpSessionHooks, authStorage, ApiError, AxiosError, AxiosHeaders } =
      await setupHttpClientTest(async (config: InternalAxiosRequestConfig) => {
        const response: AxiosResponse = {
          data: { statusCode: 401, error: 'UNAUTHORIZED', message: 'Refresh revocado' },
          status: 401,
          statusText: 'Unauthorized',
          headers: new AxiosHeaders(),
          config,
        };
        throw new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, null, response);
      });

    authStorage.setSession(INITIAL_SESSION);
    registerHttpSessionHooks({ onSessionExpired });

    await expect(httpClient.get('/v1/exchange-rate/latest')).rejects.toBeInstanceOf(ApiError);
    expect(onSessionExpired).toHaveBeenCalledTimes(1);
    expect(authStorage.getSession()).toBeNull();
  });

  it('no intenta refrescar cuando POST /v1/auth/login devuelve 401', async () => {
    let refreshCalls = 0;

    const { httpClient, authStorage, ApiError, AxiosError, AxiosHeaders } =
      await setupHttpClientTest(async (config: InternalAxiosRequestConfig) => {
        if (config.url === '/v1/auth/refresh') {
          refreshCalls += 1;
        }
        const response: AxiosResponse = {
          data: { statusCode: 401, error: 'UNAUTHORIZED', message: 'Credenciales inválidas' },
          status: 401,
          statusText: 'Unauthorized',
          headers: new AxiosHeaders(),
          config,
        };
        throw new AxiosError('Unauthorized', AxiosError.ERR_BAD_REQUEST, config, null, response);
      });

    authStorage.setSession(INITIAL_SESSION);

    await expect(
      httpClient.post('/v1/auth/login', { email: 'juan@example.com', password: 'wrong' }),
    ).rejects.toMatchObject({
      statusCode: 401,
      message: 'Credenciales inválidas',
    });
    expect(refreshCalls).toBe(0);
    expect(ApiError).toBeDefined();
  });
});