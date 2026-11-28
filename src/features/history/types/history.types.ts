import type { TransactionItem } from '@/features/exchange/types/exchange.types';

export interface HistoryQueryParams {
  startDate: string;
  endDate: string;
  page: number;
  limit: number;
  userId?: string;
}

export interface HistoryPaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface PaginatedHistoryResponse {
  data: TransactionItem[];
  meta: HistoryPaginationMeta;
}

export interface HistoryFilterState {
  startDate: string;
  endDate: string;
  userId: string;
  page: number;
  limit: number;
}

export type DateRangePreset = 'today' | '7d' | 'month';

export interface ListUsersQueryParams {
  search?: string;
  limit?: number;
}
