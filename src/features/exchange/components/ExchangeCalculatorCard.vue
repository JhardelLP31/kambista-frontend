<script setup lang="ts">
import { ArrowUpDown, Loader2 } from '@lucide/vue';
import { formatCurrency, formatExchangeRate, type CurrencyCode } from '@/core/utils/formatters';
import type {
  ExchangeFormState,
  ExchangePreview,
  ExchangeRate,
} from '@/features/exchange/types/exchange.types';
import type { ExchangeFieldErrors } from '@/features/exchange/validation/exchange-validation';
import AppAlert from '@/shared/components/AppAlert.vue';

const props = defineProps<{
  form: ExchangeFormState;
  fieldErrors: ExchangeFieldErrors;
  preview: ExchangePreview | null;
  rate: ExchangeRate | null;
  isSubmitting: boolean;
  submitError: string | null;
}>();

const emit = defineEmits<{
  'update:montoInput': [value: string];
  'update:monedaOrigen': [value: CurrencyCode];
  'update:monedaDestino': [value: CurrencyCode];
  swap: [];
  submit: [];
  dismissError: [];
}>();

const QUICK_AMOUNTS = ['100', '500', '1000'] as const;

function onAmountInput(event: Event): void {
  const target = event.target as HTMLInputElement;
  emit('update:montoInput', target.value);
}

function onOriginChange(event: Event): void {
  const target = event.target as HTMLSelectElement;
  emit('update:monedaOrigen', target.value as CurrencyCode);
}

function onDestinationChange(event: Event): void {
  const target = event.target as HTMLSelectElement;
  emit('update:monedaDestino', target.value as CurrencyCode);
}
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div class="mb-5 flex flex-wrap items-center justify-between gap-2">
      <div>
        <h1 class="text-xl font-bold tracking-tight text-slate-900">Calculadora de cambio</h1>
        <p class="mt-0.5 text-sm text-slate-600">
          El cálculo definitivo se confirma en el servidor con el último tipo de cambio SUNAT.
        </p>
      </div>
    </div>

    <AppAlert
      v-if="submitError"
      class="mb-5"
      variant="error"
      :message="submitError"
      dismissible
      @dismiss="emit('dismissError')"
    />

    <form class="space-y-4" novalidate @submit.prevent="emit('submit')">
      <div
        class="rounded-2xl border p-4 transition"
        :class="
          fieldErrors.montoInput || fieldErrors.monedas
            ? 'border-rose-300 bg-rose-50/30'
            : 'border-slate-200 bg-slate-50/60 focus-within:border-brand-indigo focus-within:bg-white'
        "
      >
        <div class="flex items-center justify-between gap-2">
          <label for="exchange-amount" class="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Tú envías
          </label>
          <div class="flex items-center gap-1.5">
            <button
              v-for="preset in QUICK_AMOUNTS"
              :key="preset"
              type="button"
              class="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 transition hover:border-brand-indigo hover:text-brand-indigo"
              @click="emit('update:montoInput', preset)"
            >
              {{ form.monedaOrigen === 'USD' ? '$' : 'S/' }} {{ preset }}
            </button>
          </div>
        </div>

        <div class="mt-2 flex items-center gap-3">
          <input
            id="exchange-amount"
            :value="form.montoInput"
            type="text"
            inputmode="decimal"
            autocomplete="off"
            placeholder="0.00"
            class="min-w-0 flex-1 bg-transparent text-2xl font-bold text-slate-900 tabular-nums placeholder:text-slate-300 focus:outline-none"
            @input="onAmountInput"
          />

          <label for="origin-currency" class="sr-only">Moneda de origen</label>
          <select
            id="origin-currency"
            :value="form.monedaOrigen"
            class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-xs focus:border-brand-indigo focus:outline-none"
            @change="onOriginChange"
          >
            <option value="USD">USD ($)</option>
            <option value="PEN">PEN (S/)</option>
          </select>
        </div>
      </div>

      <p v-if="fieldErrors.montoInput" class="text-xs font-medium text-rose-600" role="alert">
        {{ fieldErrors.montoInput }}
      </p>

      <div class="flex items-center justify-center">
        <button
          type="button"
          data-testid="swap-currencies-button"
          aria-label="Invertir monedas"
          class="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition hover:border-brand-mint hover:bg-emerald-50/60 hover:text-brand-navy"
          @click="emit('swap')"
        >
          <ArrowUpDown class="h-3.5 w-3.5 text-brand-mint-dark" />
          <span>Invertir monedas</span>
        </button>
      </div>

      <div
        class="rounded-2xl border p-4"
        :class="
          fieldErrors.monedas
            ? 'border-rose-300 bg-rose-50/30'
            : 'border-slate-200 bg-slate-50/60'
        "
      >
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Tú recibes (estimado)
          </span>
          <span
            v-if="preview"
            class="text-xs font-medium text-emerald-700 tabular-nums"
          >
            T.C. {{ preview.rateType === 'venta' ? 'Venta' : 'Compra' }}:
            {{ formatExchangeRate(preview.tipoCambio) }}
          </span>
        </div>

        <div class="mt-2 flex items-center gap-3">
          <p
            data-testid="exchange-preview-amount"
            class="min-w-0 flex-1 text-2xl font-bold text-brand-navy tabular-nums"
          >
            {{
              preview
                ? formatCurrency(preview.montoCambiado, form.monedaDestino)
                : `${form.monedaDestino === 'USD' ? '$' : 'S/'} 0.00`
            }}
          </p>

          <label for="destination-currency" class="sr-only">Moneda de destino</label>
          <select
            id="destination-currency"
            :value="form.monedaDestino"
            class="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 shadow-xs focus:border-brand-indigo focus:outline-none"
            @change="onDestinationChange"
          >
            <option value="PEN">PEN (S/)</option>
            <option value="USD">USD ($)</option>
          </select>
        </div>
      </div>

      <p v-if="fieldErrors.monedas" class="text-xs font-medium text-rose-600" role="alert">
        {{ fieldErrors.monedas }}
      </p>

      <div class="rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs text-slate-600">
        Límites permitidos: mayor a 0, máximo 7 dígitos enteros (9,999,999.99) y hasta 2 decimales.
      </div>

      <button
        type="submit"
        data-testid="submit-exchange-button"
        :disabled="props.isSubmitting || !props.rate"
        class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-navy-light disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" />
        <span>
          {{
            isSubmitting
              ? 'Procesando operación...'
              : rate
                ? 'Confirmar cambio'
                : 'Esperando tipo de cambio...'
          }}
        </span>
      </button>
    </form>
  </section>
</template>
