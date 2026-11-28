import { httpClient } from '@/core/http/http-client';
import type { AuthUser } from '@/core/storage/auth-storage';
import type { TransactionItem } from '@/features/exchange/types/exchange.types';
import type {
  HistoryQueryParams,
  ListUsersQueryParams,
  PaginatedHistoryResponse,
} from '@/features/history/types/history.types';

export const historyService = {
  async getHistory(params: HistoryQueryParams): Promise<PaginatedHistoryResponse> {
    const { data } = await httpClient.get<PaginatedHistoryResponse | TransactionItem[]>(
      '/v1/transactions/history',
      { params },
    );

    if (Array.isArray(data)) {
      return {
        data,
        meta: {
          total: data.length,
          page: params.page,
          limit: params.limit,
          totalPages: data.length === 0 ? 0 : 1,
        },
      };
    }

    return data;
  },

  async listUsers(params: ListUsersQueryParams = {}): Promise<AuthUser[]> {
    const { data } = await httpClient.get<AuthUser[]>('/v1/users', { params });
    return data;
  },
};
