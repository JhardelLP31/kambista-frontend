import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { toLocalDayBoundaryIso } from '@/core/utils/formatters';
import { useTransactionHistory } from '@/features/history/composables/useTransactionHistory';
import { historyService } from '@/features/history/services/history.service';

describe('useTransactionHistory', () => {
  it('valida que startDate no sea mayor que endDate antes de consultar la API', async () => {
    const spy = vi.spyOn(historyService, 'getHistory');
    const composable = useTransactionHistory({ isAdmin: ref(false), autoLoad: false });

    composable.filters.startDate = '2026-11-30';
    composable.filters.endDate = '2026-11-01';
    await composable.applyFilters();

    expect(spy).not.toHaveBeenCalled();
    expect(composable.validationError.value).toBe(
      'La fecha de inicio no puede ser mayor a la fecha de fin.',
    );
  });

  it('envía límites ISO locales y omite userId si el usuario no es admin', async () => {
    const spy = vi.spyOn(historyService, 'getHistory').mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });

    const composable = useTransactionHistory({ isAdmin: ref(false), autoLoad: false });
    composable.filters.startDate = '2026-11-10';
    composable.filters.endDate = '2026-11-27';
    composable.filters.userId = '6746b1a2f1d2e3a4b5c6d7e8';

    await composable.fetchHistory();

    expect(spy).toHaveBeenCalledWith({
      startDate: toLocalDayBoundaryIso('2026-11-10', 'start'),
      endDate: toLocalDayBoundaryIso('2026-11-27', 'end'),
      page: 1,
      limit: 10,
    });
    expect(composable.activeTargetUserId.value).toBeNull();
  });

  it('incluye userId cuando isAdmin es true y reinicia a página 1 al cambiar filtros', async () => {
    const spy = vi.spyOn(historyService, 'getHistory').mockResolvedValue({
      data: [],
      meta: { total: 25, page: 2, limit: 10, totalPages: 3 },
    });

    const composable = useTransactionHistory({ isAdmin: ref(true), autoLoad: false });
    await composable.goToPage(1);
    await composable.goToPage(2);
    expect(composable.filters.page).toBe(2);

    composable.filters.userId = ' 6746b1a2f1d2e3a4b5c6d7e8 ';
    await composable.applyFilters();

    expect(composable.filters.page).toBe(1);
    expect(spy).toHaveBeenLastCalledWith(
      expect.objectContaining({
        page: 1,
        limit: 10,
        userId: '6746b1a2f1d2e3a4b5c6d7e8',
      }),
    );
    expect(composable.activeTargetUserId.value).toBe('6746b1a2f1d2e3a4b5c6d7e8');
  });
});
