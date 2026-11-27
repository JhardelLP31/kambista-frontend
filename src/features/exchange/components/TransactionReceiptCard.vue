<script setup lang="ts">
import { ArrowRight, CheckCircle2, Receipt } from '@lucide/vue';
import { RouterLink } from 'vue-router';
import { formatCurrency, formatDateTime, formatExchangeRate } from '@/core/utils/formatters';
import type { TransactionItem } from '@/features/exchange/types/exchange.types';

defineProps<{
  transaction: TransactionItem;
}>();

const emit = defineEmits<{
  close: [];
}>();
</script>

<template>
  <section
    data-testid="transaction-receipt"
    aria-live="polite"
    class="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6"
  >
    <div class="flex items-start justify-between gap-3">
      <div class="flex items-center gap-3">
        <span
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"
        >
          <CheckCircle2 class="h-5 w-5" />
        </span>
        <div>
          <h2 class="text-base font-bold text-slate-900">Operación realizada con éxito</h2>
          <p class="text-xs text-slate-500">
            Registrada el {{ formatDateTime(transaction.fecha) }}
          </p>
        </div>
      </div>

      <span
        class="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 font-mono text-[11px] text-slate-600"
      >
        <Receipt class="h-3.5 w-3.5" />
        <span>#{{ transaction.id.slice(-8) }}</span>
      </span>
    </div>

    <div class="mt-4 grid gap-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
      <div>
        <p class="text-xs font-medium text-slate-500">Enviaste ({{ transaction.monedaOrigen }})</p>
        <p class="mt-1 text-lg font-bold text-slate-900 tabular-nums">
          {{ formatCurrency(transaction.monto, transaction.monedaOrigen) }}
        </p>
      </div>

      <div>
        <p class="text-xs font-medium text-slate-500">Recibiste ({{ transaction.monedaDestino }})</p>
        <p class="mt-1 text-lg font-bold text-emerald-700 tabular-nums">
          {{ formatCurrency(transaction.montoCambiado, transaction.monedaDestino) }}
        </p>
      </div>

      <div>
        <p class="text-xs font-medium text-slate-500">Tipo de cambio aplicado</p>
        <p class="mt-1 text-lg font-bold text-brand-navy tabular-nums">
          {{ formatExchangeRate(transaction.tipoCambio) }}
        </p>
      </div>
    </div>

    <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        class="text-xs font-semibold text-slate-600 transition hover:text-slate-900"
        @click="emit('close')"
      >
        Ocultar comprobante
      </button>

      <RouterLink
        to="/history"
        class="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
      >
        <span>Ver en historial</span>
        <ArrowRight class="h-3.5 w-3.5" />
      </RouterLink>
    </div>
  </section>
</template>
