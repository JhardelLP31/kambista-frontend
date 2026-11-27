import { httpClient } from '@/core/http/http-client';
import type {
  CreateTransactionPayload,
  ExchangeRate,
  TransactionItem,
} from '@/features/exchange/types/exchange.types';

export const exchangeService = {
  async getLatestRate(): Promise<ExchangeRate> {
    const { data } = await httpClient.get<ExchangeRate>('/v1/exchange-rate/latest');
    return data;
  },

  async createTransaction(payload: CreateTransactionPayload): Promise<TransactionItem> {
    const { data } = await httpClient.post<TransactionItem>('/v1/transactions', payload);
    return data;
  },
};
