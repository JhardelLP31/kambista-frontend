import { AxiosError, AxiosHeaders, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it } from 'vitest';
import { ApiError, normalizeApiError } from '@/core/http/api-error';

function createAxiosHttpError(status: number, data: unknown): AxiosError {
  const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
  return new AxiosError('Request failed', AxiosError.ERR_BAD_REQUEST, config, null, {
    status,
    statusText: 'Error',
    headers: new AxiosHeaders(),
    config,
    data,
  });
}

describe('normalizeApiError', () => {
  it('devuelve la misma instancia si ya es ApiError', () => {
    const original = new ApiError({
      message: 'Error previo',
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      details: ['Error previo'],
    });

    expect(normalizeApiError(original)).toBe(original);
  });

  it('normaliza errores de red sin respuesta HTTP', () => {
    const config = { headers: new AxiosHeaders() } as InternalAxiosRequestConfig;
    const networkError = new AxiosError('Network Error', AxiosError.ERR_NETWORK, config);

    const normalized = normalizeApiError(networkError);

    expect(normalized).toBeInstanceOf(ApiError);
    expect(normalized.statusCode).toBe(0);
    expect(normalized.code).toBe('NETWORK_ERROR');
    expect(normalized.message).toContain('No se pudo conectar con el servidor');
  });

  it('une en un solo mensaje los arrays del ValidationPipe de NestJS', () => {
    const axiosError = createAxiosHttpError(400, {
      statusCode: 400,
      error: 'BadRequestException',
      message: ['El email no es válido', 'La contraseña debe tener al menos 6 caracteres'],
    });

    const normalized = normalizeApiError(axiosError);

    expect(normalized.statusCode).toBe(400);
    expect(normalized.code).toBe('BadRequestException');
    expect(normalized.details).toEqual([
      'El email no es válido',
      'La contraseña debe tener al menos 6 caracteres',
    ]);
    expect(normalized.message).toBe(
      'El email no es válido, La contraseña debe tener al menos 6 caracteres',
    );
  });

  it('normaliza DomainException con mensaje string simple', () => {
    const axiosError = createAxiosHttpError(409, {
      statusCode: 409,
      error: 'CONFLICT',
      message: 'El email ya se encuentra registrado',
    });

    const normalized = normalizeApiError(axiosError);

    expect(normalized.statusCode).toBe(409);
    expect(normalized.code).toBe('CONFLICT');
    expect(normalized.message).toBe('El email ya se encuentra registrado');
    expect(normalized.details).toEqual(['El email ya se encuentra registrado']);
  });

  it('muestra un mensaje amigable en español ante HTTP 429', () => {
    const axiosError = createAxiosHttpError(429, {
      statusCode: 429,
      error: 'ThrottlerException',
      message: 'ThrottlerException: Too Many Requests',
    });

    const normalized = normalizeApiError(axiosError);

    expect(normalized.statusCode).toBe(429);
    expect(normalized.message).toBe(
      'Demasiados intentos. Espera un momento antes de volver a intentar.',
    );
  });
});