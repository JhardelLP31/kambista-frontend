import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '@/core/http/api-error';
import { useExchangeRate } from '@/features/exchange/composables/useExchangeRate';
import { exchangeService } from '@/features/exchange/services/exchange.service';
import type { ExchangeRate } from '@/features/exchange/types/exchange.types';

const RATE_A: ExchangeRate = {
  compra: 3.733,
  venta: 3.739,
  origen: 'SUNAT',
  moneda: 'USD',
  fecha: '2026-11-27',
  actualizadoEn: '2026-11-27T14:00:00.000Z',
};

const RATE_B: ExchangeRate = {
  ...RATE_A,
  compra: 3.74,
  venta: 3.748,
};

describe('useExchangeRate', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('marca isMissingRate=true cuando el backend responde 404 sin tipo de cambio', async () => {
    vi.spyOn(exchangeService, 'getLatestRate').mockRejectedValue(
      new ApiError({
        message: 'No existe un tipo de cambio registrado en el sistema',
        statusCode: 404,
        code: 'NOT_FOUND',
      }),
    );

    const composable = useExchangeRate({ autoStart: false });
    await composable.fetchLatest();

    expect(composable.isMissingRate.value).toBe(true);
    expect(composable.errorMessage.value).toBeNull();
    expect(composable.rate.value).toBeNull();
  });

  it('ejecuta polling periódico según el intervalo configurado y detiene con stopPolling', async () => {
    const spy = vi
      .spyOn(exchangeService, 'getLatestRate')
      .mockResolvedValueOnce(RATE_A)
      .mockResolvedValueOnce(RATE_B);

    const composable = useExchangeRate({ pollIntervalMs: 30_000, autoStart: false });
    await composable.fetchLatest();
    expect(composable.rate.value?.venta).toBe(3.739);

    composable.startPolling();
    await vi.advanceTimersByTimeAsync(30_000);

    expect(spy).toHaveBeenCalledTimes(2);
    expect(composable.rate.value?.venta).toBe(3.748);

    composable.stopPolling();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(spy).toHaveBeenCalledTimes(2);
  });
});
