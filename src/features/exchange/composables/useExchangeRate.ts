import { getCurrentInstance, onMounted, onUnmounted, ref } from 'vue';
import { appConfig } from '@/core/config/env';
import { normalizeApiError } from '@/core/http/api-error';
import { exchangeService } from '@/features/exchange/services/exchange.service';
import type { ExchangeRate } from '@/features/exchange/types/exchange.types';

export interface UseExchangeRateOptions {
  pollIntervalMs?: number;
  autoStart?: boolean;
}

/**
 * Gestiona la obtención y sincronización periódica del tipo de cambio SUNAT.
 * Sincroniza cada 30s por defecto y diferencia explícitamente el estado 404
 * (sin cotización registrada aún) de errores generales de red o servidor.
 */
export function useExchangeRate(options: UseExchangeRateOptions = {}) {
  const pollIntervalMs = options.pollIntervalMs ?? appConfig.exchangeRatePollMs;
  const autoStart = options.autoStart ?? true;

  const rate = ref<ExchangeRate | null>(null);
  const isLoading = ref(false);
  const isRefreshing = ref(false);
  const isMissingRate = ref(false);
  const errorMessage = ref<string | null>(null);

  let intervalId: ReturnType<typeof setInterval> | null = null;
  let inFlightRequest: Promise<void> | null = null;

  async function fetchLatest(fetchOptions: { silent?: boolean } = {}): Promise<void> {
    if (inFlightRequest) {
      return inFlightRequest;
    }

    const silent = fetchOptions.silent ?? false;
    if (silent && rate.value) {
      isRefreshing.value = true;
    } else {
      isLoading.value = true;
    }

    inFlightRequest = (async () => {
      try {
        const latest = await exchangeService.getLatestRate();
        rate.value = latest;
        isMissingRate.value = false;
        errorMessage.value = null;
      } catch (error: unknown) {
        const apiError = normalizeApiError(error);
        if (apiError.statusCode === 404) {
          rate.value = null;
          isMissingRate.value = true;
          errorMessage.value = null;
        } else {
          isMissingRate.value = false;
          errorMessage.value = apiError.message;
        }
      } finally {
        isLoading.value = false;
        isRefreshing.value = false;
        inFlightRequest = null;
      }
    })();

    return inFlightRequest;
  }

  function stopPolling(): void {
    if (intervalId !== null) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function startPolling(): void {
    stopPolling();
    if (pollIntervalMs > 0) {
      intervalId = setInterval(() => {
        void fetchLatest({ silent: true });
      }, pollIntervalMs);
    }
  }

  if (autoStart && getCurrentInstance()) {
    onMounted(() => {
      void fetchLatest();
      startPolling();
    });

    onUnmounted(() => {
      stopPolling();
    });
  }

  return {
    rate,
    isLoading,
    isRefreshing,
    isMissingRate,
    errorMessage,
    fetchLatest,
    startPolling,
    stopPolling,
  };
}
