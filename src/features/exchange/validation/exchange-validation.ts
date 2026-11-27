import type { CurrencyCode } from '@/core/utils/formatters';
import type {
  ExchangeFormState,
  ExchangePreview,
  ExchangeRate,
} from '@/features/exchange/types/exchange.types';

export type ExchangeFieldErrors = Partial<Record<'montoInput' | 'monedas', string>>;

export const MAX_EXCHANGE_AMOUNT = 9_999_999.99;
const SUPPORTED_CURRENCIES: readonly CurrencyCode[] = ['USD', 'PEN'];
const NUMERIC_INPUT_PATTERN = /^\d+(\.\d+)?$/;

function roundToTwoDecimals(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Parsea y valida un string de monto según las reglas del dominio:
 * - No vacío
 * - Numérico positivo con punto decimal
 * - Máximo 7 dígitos enteros (9,999,999.99)
 * - Máximo 2 decimales
 */
export function parseValidAmount(rawInput: string): { value: number | null; error?: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { value: null, error: 'El monto a cambiar es obligatorio.' };
  }

  if (!NUMERIC_INPUT_PATTERN.test(trimmed)) {
    return {
      value: null,
      error: 'Ingresa un monto numérico válido mayor a cero (usa punto para decimales).',
    };
  }

  const [integerPart = '', decimalPart = ''] = trimmed.split('.');
  const normalizedInteger = integerPart.replace(/^0+(?=\d)/, '');

  if (normalizedInteger.length > 7) {
    return {
      value: null,
      error: 'El monto no puede superar 7 dígitos enteros (máximo 9,999,999.99).',
    };
  }

  if (decimalPart.length > 2) {
    return {
      value: null,
      error: 'El monto admite como máximo 2 decimales.',
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return {
      value: null,
      error: 'El monto debe ser mayor a cero.',
    };
  }

  if (parsed > MAX_EXCHANGE_AMOUNT) {
    return {
      value: null,
      error: 'El monto no puede superar 9,999,999.99.',
    };
  }

  return { value: parsed };
}

export function validateExchangeForm(state: ExchangeFormState): {
  errors: ExchangeFieldErrors;
  parsedAmount: number | null;
} {
  const errors: ExchangeFieldErrors = {};

  if (
    !SUPPORTED_CURRENCIES.includes(state.monedaOrigen) ||
    !SUPPORTED_CURRENCIES.includes(state.monedaDestino)
  ) {
    errors.monedas = 'Selecciona monedas de origen y destino válidas.';
  } else if (state.monedaOrigen === state.monedaDestino) {
    errors.monedas = 'Las monedas de origen y destino no pueden ser iguales.';
  }

  const amountResult = parseValidAmount(state.montoInput);
  if (amountResult.error) {
    errors.montoInput = amountResult.error;
  }

  return {
    errors,
    parsedAmount: errors.montoInput ? null : amountResult.value,
  };
}

export function hasExchangeErrors(errors: ExchangeFieldErrors): boolean {
  return Boolean(errors.montoInput || errors.monedas);
}

/**
 * Replica en cliente la fórmula exacta del backend para vista previa instantánea:
 * - USD -> PEN usa tipo de cambio venta (monto * venta)
 * - PEN -> USD usa tipo de cambio compra (monto / compra)
 */
export function calculateExchangePreview(
  amount: number | null,
  monedaOrigen: CurrencyCode,
  monedaDestino: CurrencyCode,
  rate: ExchangeRate | null,
): ExchangePreview | null {
  if (!rate || amount === null || !Number.isFinite(amount) || amount <= 0) {
    return null;
  }
  if (monedaOrigen === monedaDestino) {
    return null;
  }

  if (monedaOrigen === 'USD' && monedaDestino === 'PEN') {
    if (rate.venta <= 0) {
      return null;
    }
    return {
      montoCambiado: roundToTwoDecimals(amount * rate.venta),
      tipoCambio: rate.venta,
      rateType: 'venta',
    };
  }

  if (rate.compra <= 0) {
    return null;
  }
  return {
    montoCambiado: roundToTwoDecimals(amount / rate.compra),
    tipoCambio: rate.compra,
    rateType: 'compra',
  };
}
