import { describe, expect, it } from 'vitest';
import type { ExchangeRate } from '@/features/exchange/types/exchange.types';
import {
  calculateExchangePreview,
  hasExchangeErrors,
  parseValidAmount,
  validateExchangeForm,
} from '@/features/exchange/validation/exchange-validation';

const SAMPLE_RATE: ExchangeRate = {
  compra: 3.733,
  venta: 3.739,
  origen: 'SUNAT',
  moneda: 'USD',
  fecha: '2026-11-27',
  actualizadoEn: '2026-11-27T14:00:00.000Z',
};

describe('exchange-validation', () => {
  describe('parseValidAmount', () => {
    it('rechaza campo vacío, cero, negativos y notación científica', () => {
      expect(parseValidAmount('').error).toBe('El monto a cambiar es obligatorio.');
      expect(parseValidAmount('   ').error).toBe('El monto a cambiar es obligatorio.');
      expect(parseValidAmount('0').error).toBe('El monto debe ser mayor a cero.');
      expect(parseValidAmount('0.00').error).toBe('El monto debe ser mayor a cero.');
      expect(parseValidAmount('-10').error).toContain('monto numérico válido');
      expect(parseValidAmount('1e5').error).toContain('monto numérico válido');
    });

    it('rechaza montos con más de 2 decimales', () => {
      const result = parseValidAmount('100.123');
      expect(result.value).toBeNull();
      expect(result.error).toBe('El monto admite como máximo 2 decimales.');
    });

    it('rechaza montos que superen 7 dígitos enteros (máximo 9,999,999.99)', () => {
      const eightDigits = parseValidAmount('10000000');
      expect(eightDigits.value).toBeNull();
      expect(eightDigits.error).toContain('7 dígitos enteros');

      const maxAllowed = parseValidAmount('9999999.99');
      expect(maxAllowed.error).toBeUndefined();
      expect(maxAllowed.value).toBe(9_999_999.99);
    });

    it('acepta montos válidos con 0, 1 o 2 decimales', () => {
      expect(parseValidAmount('100')).toEqual({ value: 100 });
      expect(parseValidAmount('250.5')).toEqual({ value: 250.5 });
      expect(parseValidAmount('1234567.89')).toEqual({ value: 1_234_567.89 });
    });
  });

  describe('validateExchangeForm', () => {
    it('rechaza monedas iguales USD -> USD y PEN -> PEN', () => {
      const usdSame = validateExchangeForm({
        montoInput: '100',
        monedaOrigen: 'USD',
        monedaDestino: 'USD',
      });
      expect(usdSame.errors.monedas).toBe('Las monedas de origen y destino no pueden ser iguales.');
      expect(hasExchangeErrors(usdSame.errors)).toBe(true);

      const penSame = validateExchangeForm({
        montoInput: '100',
        monedaOrigen: 'PEN',
        monedaDestino: 'PEN',
      });
      expect(penSame.errors.monedas).toBe('Las monedas de origen y destino no pueden ser iguales.');
    });

    it('aprueba una operación válida USD -> PEN', () => {
      const result = validateExchangeForm({
        montoInput: '150.25',
        monedaOrigen: 'USD',
        monedaDestino: 'PEN',
      });
      expect(hasExchangeErrors(result.errors)).toBe(false);
      expect(result.parsedAmount).toBe(150.25);
    });
  });

  describe('calculateExchangePreview', () => {
    it('calcula USD -> PEN multiplicando por venta y redondeando a 2 decimales', () => {
      const preview = calculateExchangePreview(100, 'USD', 'PEN', SAMPLE_RATE);
      expect(preview).toEqual({
        montoCambiado: 373.9,
        tipoCambio: 3.739,
        rateType: 'venta',
      });
    });

    it('calcula PEN -> USD dividiendo entre compra y redondeando a 2 decimales', () => {
      const preview = calculateExchangePreview(373.3, 'PEN', 'USD', SAMPLE_RATE);
      expect(preview).toEqual({
        montoCambiado: 100,
        tipoCambio: 3.733,
        rateType: 'compra',
      });
    });

    it('devuelve null si falta tipo de cambio o monedas coinciden', () => {
      expect(calculateExchangePreview(100, 'USD', 'PEN', null)).toBeNull();
      expect(calculateExchangePreview(100, 'USD', 'USD', SAMPLE_RATE)).toBeNull();
    });
  });
});
