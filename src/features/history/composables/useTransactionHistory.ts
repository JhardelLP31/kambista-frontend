import { getCurrentInstance, onMounted, reactive, ref, type Ref } from 'vue';
import { normalizeApiError } from '@/core/http/api-error';
import { getTodayDateInputValue, toLocalDayBoundaryIso } from '@/core/utils/formatters';
import type { TransactionItem } from '@/features/exchange/types/exchange.types';
import { historyService } from '@/features/history/services/history.service';
import type {
  DateRangePreset,
  HistoryFilterState,
  HistoryPaginationMeta,
  HistoryQueryParams,
} from '@/features/history/types/history.types';

export interface UseTransactionHistoryOptions {
  isAdmin: Ref<boolean>;
  autoLoad?: boolean;
  defaultLimit?: number;
}

function getRelativeDateInput(daysAgo: number): string {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return getTodayDateInputValue(date);
}

function getMonthStartDateInput(): string {
  const now = new Date();
  return getTodayDateInputValue(new Date(now.getFullYear(), now.getMonth(), 1));
}

export function useTransactionHistory(options: UseTransactionHistoryOptions) {
  const defaultLimit = options.defaultLimit ?? 10;
  const autoLoad = options.autoLoad ?? true;

  const filters = reactive<HistoryFilterState>({
    startDate: getRelativeDateInput(7),
    endDate: getTodayDateInputValue(),
    userId: '',
    page: 1,
    limit: defaultLimit,
  });

  const items = ref<TransactionItem[]>([]);
  const meta = ref<HistoryPaginationMeta>({
    total: 0,
    page: 1,
    limit: defaultLimit,
    totalPages: 0,
  });
  const isLoading = ref(false);
  const errorMessage = ref<string | null>(null);
  const validationError = ref<string | null>(null);
  const activeTargetUserId = ref<string | null>(null);

  function validateFilters(): boolean {
    validationError.value = null;

    if (!filters.startDate || !filters.endDate) {
      validationError.value = 'Debes seleccionar tanto la fecha de inicio como la fecha de fin.';
      return false;
    }

    if (filters.startDate > filters.endDate) {
      validationError.value = 'La fecha de inicio no puede ser mayor a la fecha de fin.';
      return false;
    }

    return true;
  }

  async function fetchHistory(): Promise<void> {
    if (!validateFilters()) {
      return;
    }

    isLoading.value = true;
    errorMessage.value = null;

    try {
      const trimmedUserId = filters.userId.trim();
      const canQueryTargetUser = options.isAdmin.value && trimmedUserId.length > 0;

      const queryParams: HistoryQueryParams = {
        startDate: toLocalDayBoundaryIso(filters.startDate, 'start'),
        endDate: toLocalDayBoundaryIso(filters.endDate, 'end'),
        page: filters.page,
        limit: filters.limit,
        ...(canQueryTargetUser ? { userId: trimmedUserId } : {}),
      };

      const response = await historyService.getHistory(queryParams);
      items.value = response.data;
      meta.value = response.meta;
      activeTargetUserId.value = canQueryTargetUser ? trimmedUserId : null;
    } catch (error: unknown) {
      errorMessage.value = normalizeApiError(error).message;
    } finally {
      isLoading.value = false;
    }
  }

  async function applyFilters(): Promise<void> {
    filters.page = 1;
    await fetchHistory();
  }

  async function goToPage(nextPage: number): Promise<void> {
    if (nextPage < 1 || (meta.value.totalPages > 0 && nextPage > meta.value.totalPages)) {
      return;
    }
    filters.page = nextPage;
    await fetchHistory();
  }

  async function changeLimit(nextLimit: number): Promise<void> {
    filters.limit = nextLimit;
    filters.page = 1;
    await fetchHistory();
  }

  async function applyPreset(preset: DateRangePreset): Promise<void> {
    const today = getTodayDateInputValue();
    if (preset === 'today') {
      filters.startDate = today;
      filters.endDate = today;
    } else if (preset === '7d') {
      filters.startDate = getRelativeDateInput(7);
      filters.endDate = today;
    } else {
      filters.startDate = getMonthStartDateInput();
      filters.endDate = today;
    }
    filters.page = 1;
    await fetchHistory();
  }

  if (autoLoad && getCurrentInstance()) {
    onMounted(() => {
      void fetchHistory();
    });
  }

  return {
    filters,
    items,
    meta,
    isLoading,
    errorMessage,
    validationError,
    activeTargetUserId,
    fetchHistory,
    applyFilters,
    goToPage,
    changeLimit,
    applyPreset,
  };
}
