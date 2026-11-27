export type CurrencyCode = 'USD' | 'PEN';

const CURRENCY_SYMBOLS: Record<CurrencyCode, string> = {
  USD: '$',
  PEN: 'S/',
};

const amountFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const rateFormatter = new Intl.NumberFormat('es-PE', {
  minimumFractionDigits: 3,
  maximumFractionDigits: 4,
});

const dateTimeFormatter = new Intl.DateTimeFormat('es-PE', {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Formatea un monto con separadores locales y símbolo explícito ($ o S/)
 * para evitar variaciones entre navegadores con Intl currency.
 */
export function formatCurrency(amount: number, currency: CurrencyCode): string {
  if (!Number.isFinite(amount)) {
    return `${CURRENCY_SYMBOLS[currency]} 0.00`;
  }
  return `${CURRENCY_SYMBOLS[currency]} ${amountFormatter.format(amount)}`;
}

/**
 * Formatea el tipo de cambio SUNAT mostrando 3 a 4 decimales (ej. 3.739).
 */
export function formatExchangeRate(rate: number): string {
  if (!Number.isFinite(rate)) {
    return '0.000';
  }
  return rateFormatter.format(rate);
}

/**
 * Formatea una fecha ISO UTC a fecha y hora local legible (Perú).
 */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  return dateTimeFormatter.format(date);
}

/**
 * Devuelve la fecha local actual en formato YYYY-MM-DD para <input type="date">.
 * No usa toISOString() porque en UTC-5 después de las 19:00 devolvería el día siguiente.
 */
export function getTodayDateInputValue(referenceDate: Date = new Date()): string {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, '0');
  const day = String(referenceDate.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Convierte una fecha YYYY-MM-DD (hora local del usuario) al instante ISO UTC
 * equivalente al inicio (00:00:00.000) o fin (23:59:59.999) de ese día local.
 */
export function toLocalDayBoundaryIso(
  dateStr: string,
  boundary: 'start' | 'end',
): string {
  const trimmed = dateStr.trim();
  if (!DATE_ONLY_PATTERN.test(trimmed)) {
    throw new Error(`Fecha inválida '${dateStr}'. Se esperaba formato YYYY-MM-DD.`);
  }

  const timePart = boundary === 'start' ? 'T00:00:00.000' : 'T23:59:59.999';
  const localDate = new Date(`${trimmed}${timePart}`);

  if (Number.isNaN(localDate.getTime())) {
    throw new Error(`La fecha '${dateStr}' no existe en el calendario.`);
  }

  return localDate.toISOString();
}