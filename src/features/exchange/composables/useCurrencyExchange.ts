import { computed, reactive, ref, type Ref } from 'vue';
import { normalizeApiError } from '@/core/http/api-error';
import { exchangeService } from '@/features/exchange/services/exchange.service';
import type {
  ExchangeFormState,
  ExchangeRate,
  TransactionItem,
} from '@/features/exchange/types/exchange.types';
import {
  calculateExchangePreview,
  hasExchangeErrors,
  parseValidAmount,
  validateExchangeForm,
  type ExchangeFieldErrors,
} from '@/features/exchange/validation/exchange-validation';

export function useCurrencyExchange(rate: Ref<ExchangeRate | null>) {
  const form = reactive<ExchangeFormState>({
    montoInput: '',
    monedaOrigen: 'USD',
    monedaDestino: 'PEN',
  });

  const fieldErrors = ref<ExchangeFieldErrors>({});
  const hasTriedSubmit = ref(false);
  const isSubmitting = ref(false);
  const submitError = ref<string | null>(null);
  const lastTransaction = ref<TransactionItem | null>(null);

  const parsedAmount = computed(() => parseValidAmount(form.montoInput).value);

  const preview = computed(() =>
    calculateExchangePreview(
      parsedAmount.value,
      form.monedaOrigen,
      form.monedaDestino,
      rate.value,
    ),
  );

  function revalidateCurrenciesIfDirty(): void {
    if (form.monedaOrigen === form.monedaDestino) {
      fieldErrors.value = {
        ...fieldErrors.value,
        monedas: 'Las monedas de origen y destino no pueden ser iguales.',
      };
      return;
    }

    if (fieldErrors.value.monedas) {
      fieldErrors.value = {
        ...fieldErrors.value,
        monedas: undefined,
      };
    }
  }

  function handleAmountInput(): void {
    submitError.value = null;
    if (hasTriedSubmit.value || fieldErrors.value.montoInput) {
      const { errors } = validateExchangeForm(form);
      fieldErrors.value = {
        ...fieldErrors.value,
        montoInput: errors.montoInput,
      };
    }
  }

  function handleCurrencyChange(): void {
    submitError.value = null;
    revalidateCurrenciesIfDirty();
  }

  function swapCurrencies(): void {
    const previousOrigin = form.monedaOrigen;
    form.monedaOrigen = form.monedaDestino;
    form.monedaDestino = previousOrigin;
    submitError.value = null;
    revalidateCurrenciesIfDirty();
  }

  function resetReceipt(): void {
    lastTransaction.value = null;
  }

  async function submitExchange(): Promise<TransactionItem | null> {
    hasTriedSubmit.value = true;
    submitError.value = null;

    const { errors, parsedAmount: validatedAmount } = validateExchangeForm(form);
    fieldErrors.value = errors;

    if (hasExchangeErrors(errors) || validatedAmount === null) {
      return null;
    }

    if (!rate.value) {
      submitError.value =
        'Aún no hay un tipo de cambio disponible para operar. Intenta actualizar la cotización.';
      return null;
    }

    isSubmitting.value = true;
    try {
      const created = await exchangeService.createTransaction({
        monedaOrigen: form.monedaOrigen,
        monedaDestino: form.monedaDestino,
        monto: validatedAmount,
      });

      lastTransaction.value = created;
      form.montoInput = '';
      fieldErrors.value = {};
      hasTriedSubmit.value = false;
      return created;
    } catch (error: unknown) {
      submitError.value = normalizeApiError(error).message;
      return null;
    } finally {
      isSubmitting.value = false;
    }
  }

  return {
    form,
    fieldErrors,
    isSubmitting,
    submitError,
    lastTransaction,
    parsedAmount,
    preview,
    handleAmountInput,
    handleCurrencyChange,
    swapCurrencies,
    resetReceipt,
    submitExchange,
  };
}
