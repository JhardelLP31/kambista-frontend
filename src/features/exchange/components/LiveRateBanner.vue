<script setup lang="ts">
import { RefreshCw, TrendingUp } from '@lucide/vue';
import { formatDateTime, formatExchangeRate } from '@/core/utils/formatters';
import type { ExchangeRate } from '@/features/exchange/types/exchange.types';
import AppAlert from '@/shared/components/AppAlert.vue';
import AppBadge from '@/shared/components/AppBadge.vue';

defineProps<{
  rate: ExchangeRate | null;
  isLoading: boolean;
  isRefreshing: boolean;
  isMissingRate: boolean;
  errorMessage: string | null;
}>();

const emit = defineEmits<{
  refresh: [];
}>();
</script>

<template>
  <section
    aria-label="Tipo de cambio SUNAT"
    class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
  >
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2.5">
        <span
          class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-navy text-brand-mint"
        >
          <TrendingUp class="h-4 w-4" />
        </span>
        <div>
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-semibold text-slate-900">Tipo de cambio SUNAT</h2>
            <AppBadge v-if="rate" variant="mint">
              <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
              <span>{{ rate.origen }} · En vivo</span>
            </AppBadge>
          </div>
          <p v-if="rate" class="text-xs text-slate-500">
            Actualizado: {{ formatDateTime(rate.actualizadoEn) }} · Fecha referencia {{ rate.fecha }}
          </p>
          <p v-else class="text-xs text-slate-500">Sincronización automática cada 30 segundos</p>
        </div>
      </div>

      <button
        type="button"
        data-testid="refresh-rate-button"
        :disabled="isLoading || isRefreshing"
        class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        @click="emit('refresh')"
      >
        <RefreshCw class="h-3.5 w-3.5" :class="{ 'animate-spin': isLoading || isRefreshing }" />
        <span>{{ isRefreshing ? 'Actualizando...' : 'Actualizar' }}</span>
      </button>
    </div>

    <div v-if="isLoading && !rate" class="mt-4 grid gap-3 sm:grid-cols-2" data-testid="rate-skeleton">
      <div class="h-20 animate-pulse rounded-xl bg-slate-100" />
      <div class="h-20 animate-pulse rounded-xl bg-slate-100" />
    </div>

    <div v-else-if="isMissingRate" class="mt-4">
      <AppAlert
        variant="warning"
        title="Cotización aún no disponible"
        message="El servidor todavía no tiene un tipo de cambio SUNAT registrado. Presiona Actualizar en unos segundos."
      />
    </div>

    <div v-else-if="errorMessage && !rate" class="mt-4">
      <AppAlert variant="error" title="No se pudo obtener el tipo de cambio" :message="errorMessage" />
    </div>

    <div v-else-if="rate" class="mt-4 space-y-3">
      <AppAlert
        v-if="errorMessage"
        variant="warning"
        title="No se pudo refrescar la última lectura"
        :message="errorMessage"
      />

      <div class="grid gap-3 sm:grid-cols-2">
        <div class="rounded-xl border border-slate-200/80 bg-slate-50/80 p-4">
          <div class="flex items-center justify-between text-xs font-medium text-slate-500">
            <span>Compra (PEN → USD)</span>
            <span class="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 ring-1 ring-slate-200">
              1 USD
            </span>
          </div>
          <p class="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">
            S/ {{ formatExchangeRate(rate.compra) }}
          </p>
        </div>

        <div class="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4">
          <div class="flex items-center justify-between text-xs font-medium text-emerald-800">
            <span>Venta (USD → PEN)</span>
            <span class="rounded bg-white px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
              1 USD
            </span>
          </div>
          <p class="mt-1.5 text-2xl font-bold tracking-tight text-brand-navy tabular-nums">
            S/ {{ formatExchangeRate(rate.venta) }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>
