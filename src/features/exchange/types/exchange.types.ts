import type { CurrencyCode } from '@/core/utils/formatters';

export interface ExchangeRate {
  compra: number;
  venta: number;
  origen: string;
  moneda: string;
  fecha: string;
  actualizadoEn: string;
}

export interface CreateTransactionPayload {
  monedaOrigen: CurrencyCode;
  monedaDestino: CurrencyCode;
  monto: number;
}

export interface TransactionItem {
  id: string;
  monedaOrigen: CurrencyCode;
  monedaDestino: CurrencyCode;
  monto: number;
  montoCambiado: number;
  tipoCambio: number;
  fecha: string;
}

export interface ExchangeFormState {
  montoInput: string;
  monedaOrigen: CurrencyCode;
  monedaDestino: CurrencyCode;
}

export interface ExchangePreview {
  montoCambiado: number;
  tipoCambio: number;
  rateType: 'compra' | 'venta';
}
