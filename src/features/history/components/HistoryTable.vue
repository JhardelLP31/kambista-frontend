<script setup lang="ts">
import { ArrowRight, History, RefreshCw } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import { formatCurrency, formatDateTime, formatExchangeRate } from '@/core/utils/formatters';
import type { TransactionItem } from '@/features/exchange/types/exchange.types';
import AppAlert from '@/shared/components/AppAlert.vue';
import AppBadge from '@/shared/components/AppBadge.vue';

defineProps<{
  items: TransactionItem[];
  isLoading: boolean;
  errorMessage: string | null;
}>();

const emit = defineEmits<{
  retry: [];
}>();
</script>

<template>
  <div class="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
    <div v-if="isLoading" class="space-y-3 p-6" data-testid="history-loading">
      <div v-for="row in 4" :key="row" class="h-12 animate-pulse rounded-xl bg-slate-100" />
    </div>

    <div v-else-if="errorMessage" class="space-y-4 p-6">
      <AppAlert variant="error" title="Error al cargar el historial" :message="errorMessage" />
      <button
        type="button"
        class="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        @click="emit('retry')"
      >
        <RefreshCw class="h-3.5 w-3.5" />
        <span>Reintentar</span>
      </button>
    </div>

    <div
      v-else-if="items.length === 0"
      data-testid="history-empty"
      class="flex flex-col items-center justify-center px-6 py-14 text-center"
    >
      <span
        class="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500"
      >
        <History class="h-6 w-6" />
      </span>
      <h3 class="mt-4 text-base font-semibold text-slate-900">
        No se encontraron operaciones en este rango
      </h3>
      <p class="mt-1 max-w-sm text-sm text-slate-500">
        Prueba ampliando el rango de fechas o realiza tu primera operación de cambio.
      </p>
      <RouterLink
        to="/exchange"
        class="mt-5 inline-flex items-center gap-1.5 rounded-xl bg-brand-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-navy-light"
      >
        <span>Ir a cambiar divisas</span>
        <ArrowRight class="h-3.5 w-3.5" />
      </RouterLink>
    </div>

    <template v-else>
      <div class="hidden overflow-x-auto md:block">
        <table class="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead class="bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th class="px-6 py-3.5">Fecha</th>
              <th class="px-6 py-3.5">Operación</th>
              <th class="px-6 py-3.5 text-right">Monto enviado</th>
              <th class="px-6 py-3.5 text-right">Monto recibido</th>
              <th class="px-6 py-3.5 text-right">Tipo de cambio</th>
              <th class="px-6 py-3.5 text-right">Referencia</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-slate-100 bg-white">
            <tr
              v-for="tx in items"
              :key="tx.id"
              class="transition hover:bg-slate-50/70"
            >
              <td class="whitespace-nowrap px-6 py-4 text-slate-600">
                {{ formatDateTime(tx.fecha) }}
              </td>
              <td class="whitespace-nowrap px-6 py-4">
                <AppBadge :variant="tx.monedaOrigen === 'USD' ? 'indigo' : 'mint'">
                  <span>{{ tx.monedaOrigen }}</span>
                  <ArrowRight class="h-3 w-3" />
                  <span>{{ tx.monedaDestino }}</span>
                </AppBadge>
              </td>
              <td class="whitespace-nowrap px-6 py-4 text-right font-medium text-slate-900 tabular-nums">
                {{ formatCurrency(tx.monto, tx.monedaOrigen) }}
              </td>
              <td class="whitespace-nowrap px-6 py-4 text-right font-semibold text-emerald-700 tabular-nums">
                {{ formatCurrency(tx.montoCambiado, tx.monedaDestino) }}
              </td>
              <td class="whitespace-nowrap px-6 py-4 text-right text-slate-700 tabular-nums">
                {{ formatExchangeRate(tx.tipoCambio) }}
              </td>
              <td class="whitespace-nowrap px-6 py-4 text-right font-mono text-xs text-slate-400">
                #{{ tx.id.slice(-8) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <ul class="divide-y divide-slate-100 md:hidden">
        <li v-for="tx in items" :key="tx.id" class="space-y-2 p-4">
          <div class="flex items-center justify-between gap-2">
            <AppBadge :variant="tx.monedaOrigen === 'USD' ? 'indigo' : 'mint'">
              <span>{{ tx.monedaOrigen }}</span>
              <ArrowRight class="h-3 w-3" />
              <span>{{ tx.monedaDestino }}</span>
            </AppBadge>
            <span class="font-mono text-xs text-slate-400">#{{ tx.id.slice(-8) }}</span>
          </div>

          <div class="flex items-baseline justify-between gap-2">
            <span class="text-sm font-medium text-slate-700 tabular-nums">
              {{ formatCurrency(tx.monto, tx.monedaOrigen) }}
            </span>
            <span class="text-base font-bold text-emerald-700 tabular-nums">
              {{ formatCurrency(tx.montoCambiado, tx.monedaDestino) }}
            </span>
          </div>

          <div class="flex items-center justify-between text-xs text-slate-500">
            <span>{{ formatDateTime(tx.fecha) }}</span>
            <span class="tabular-nums">T.C. {{ formatExchangeRate(tx.tipoCambio) }}</span>
          </div>
        </li>
      </ul>

      <slot name="footer" />
    </template>
  </div>
</template>
