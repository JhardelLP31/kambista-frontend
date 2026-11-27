<script setup lang="ts">
import type { CurrencyCode } from '@/core/utils/formatters';
import ExchangeCalculatorCard from '@/features/exchange/components/ExchangeCalculatorCard.vue';
import LiveRateBanner from '@/features/exchange/components/LiveRateBanner.vue';
import TransactionReceiptCard from '@/features/exchange/components/TransactionReceiptCard.vue';
import { useCurrencyExchange } from '@/features/exchange/composables/useCurrencyExchange';
import { useExchangeRate } from '@/features/exchange/composables/useExchangeRate';
import AppShellLayout from '@/shared/layouts/AppShellLayout.vue';

const {
  rate,
  isLoading,
  isRefreshing,
  isMissingRate,
  errorMessage,
  fetchLatest,
} = useExchangeRate();

const {
  form,
  fieldErrors,
  isSubmitting,
  submitError,
  lastTransaction,
  preview,
  handleAmountInput,
  handleCurrencyChange,
  swapCurrencies,
  resetReceipt,
  submitExchange,
} = useCurrencyExchange(rate);

function updateMontoInput(value: string): void {
  form.montoInput = value;
  handleAmountInput();
}

function updateMonedaOrigen(value: CurrencyCode): void {
  form.monedaOrigen = value;
  handleCurrencyChange();
}

function updateMonedaDestino(value: CurrencyCode): void {
  form.monedaDestino = value;
  handleCurrencyChange();
}

async function handleSubmit(): Promise<void> {
  await submitExchange();
}
</script>

<template>
  <AppShellLayout>
    <div class="mx-auto max-w-3xl space-y-6">
      <LiveRateBanner
        :rate="rate"
        :is-loading="isLoading"
        :is-refreshing="isRefreshing"
        :is-missing-rate="isMissingRate"
        :error-message="errorMessage"
        @refresh="fetchLatest({ silent: Boolean(rate) })"
      />

      <TransactionReceiptCard
        v-if="lastTransaction"
        :transaction="lastTransaction"
        @close="resetReceipt"
      />

      <ExchangeCalculatorCard
        :form="form"
        :field-errors="fieldErrors"
        :preview="preview"
        :rate="rate"
        :is-submitting="isSubmitting"
        :submit-error="submitError"
        @update:monto-input="updateMontoInput"
        @update:moneda-origen="updateMonedaOrigen"
        @update:moneda-destino="updateMonedaDestino"
        @swap="swapCurrencies"
        @submit="handleSubmit"
        @dismiss-error="submitError = null"
      />
    </div>
  </AppShellLayout>
</template>
