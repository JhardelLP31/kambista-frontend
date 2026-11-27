import { describe, expect, it } from 'vitest';
import {
  formatCurrency,
  formatDateTime,
  formatExchangeRate,
  getTodayDateInputValue,
  toLocalDayBoundaryIso,
} from '@/core/utils/formatters';

describe('formatters', () => {
  it('formatea montos en USD y PEN con símbolo y 2 decimales', () => {
    expect(formatCurrency(1250.5, 'USD')).toBe('$ 1,250.50');
    expect(formatCurrency(500, 'PEN')).toBe('S/ 500.00');
  });

  it('formatea el tipo de cambio con al menos 3 decimales', () => {
    expect(formatExchangeRate(3.739)).toBe('3.739');
    expect(formatExchangeRate(3.7)).toBe('3.700');
  });

  it('devuelve la fecha local actual en YYYY-MM-DD sin desfase nocturno UTC', () => {
    const lateNightLocal = new Date(2026, 10, 27, 23, 30, 0);
    expect(getTodayDateInputValue(lateNightLocal)).toBe('2026-11-27');
  });

  it('convierte límites YYYY-MM-DD a timestamps ISO del inicio y fin del día local', () => {
    const startIso = toLocalDayBoundaryIso('2026-11-27', 'start');
    const endIso = toLocalDayBoundaryIso('2026-11-27', 'end');

    expect(startIso).toBe(new Date('2026-11-27T00:00:00.000').toISOString());
    expect(endIso).toBe(new Date('2026-11-27T23:59:59.999').toISOString());
  });

  it('lanza error si el formato de fecha no es YYYY-MM-DD', () => {
    expect(() => toLocalDayBoundaryIso('27/11/2026', 'start')).toThrow();
  });

  it('conserva la cadena original si formatDateTime recibe una fecha inválida', () => {
    expect(formatDateTime('fecha-invalida')).toBe('fecha-invalida');
  });
});