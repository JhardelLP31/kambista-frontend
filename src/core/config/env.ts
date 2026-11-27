const DEFAULT_API_BASE_URL = 'http://localhost:3000';
const DEFAULT_POLL_INTERVAL_MS = 30_000;

function normalizeBaseUrl(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    return DEFAULT_API_BASE_URL;
  }
  return trimmed.replace(/\/+$/, '');
}

function parsePollInterval(rawInterval: string | undefined): number {
  const parsed = Number(rawInterval);
  if (!Number.isFinite(parsed) || parsed < 5_000) {
    return DEFAULT_POLL_INTERVAL_MS;
  }
  return Math.floor(parsed);
}

export const appConfig = {
  apiBaseUrl: normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL),
  exchangeRatePollMs: parsePollInterval(import.meta.env.VITE_EXCHANGE_RATE_POLL_MS),
} as const;
