import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import { createAppRouter } from '@/core/router';
import { authStorage, type UserRole } from '@/core/storage/auth-storage';
import { historyService } from '@/features/history/services/history.service';
import HistoryView from '@/features/history/views/HistoryView.vue';

async function mountHistoryView(role: UserRole = 'user') {
  authStorage.setSession({
    accessToken: 'jwt-access',
    refreshToken: 'jwt-refresh',
    user: {
      id: 'u-1',
      nombre: role === 'admin' ? 'Admin Kambista' : 'Juan Pérez',
      email: 'user@example.com',
      rol: role,
    },
  });

  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createAppRouter(createMemoryHistory(), pinia);

  await router.push('/history');
  await router.isReady();

  const wrapper = mount(HistoryView, {
    global: {
      plugins: [pinia, router],
    },
  });

  await flushPromises();
  return { wrapper };
}

describe('HistoryView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('oculta el filtro userId para rol user y renderiza transacciones paginadas', async () => {
    vi.spyOn(historyService, 'getHistory').mockResolvedValue({
      data: [
        {
          id: '6746b2b3f1d2e3a4b5c6d7e9',
          monedaOrigen: 'USD',
          monedaDestino: 'PEN',
          monto: 100,
          montoCambiado: 373.9,
          tipoCambio: 3.739,
          fecha: '2026-11-27T14:00:00.000Z',
        },
      ],
      meta: { total: 15, page: 1, limit: 10, totalPages: 2 },
    });

    const { wrapper } = await mountHistoryView('user');

    expect(wrapper.find('#history-user-id').exists()).toBe(false);
    expect(wrapper.text()).toContain('$ 100.00');
    expect(wrapper.text()).toContain('S/ 373.90');
    expect(wrapper.text()).toContain('Página 1 de 2');
  });

  it('habilita el filtro userId para rol admin y permite avanzar de página', async () => {
    const spy = vi
      .spyOn(historyService, 'getHistory')
      .mockResolvedValueOnce({
        data: [
          {
            id: 'tx-1',
            monedaOrigen: 'USD',
            monedaDestino: 'PEN',
            monto: 50,
            montoCambiado: 186.95,
            tipoCambio: 3.739,
            fecha: '2026-11-27T14:00:00.000Z',
          },
        ],
        meta: { total: 20, page: 1, limit: 10, totalPages: 2 },
      })
      .mockResolvedValueOnce({
        data: [
          {
            id: 'tx-2',
            monedaOrigen: 'PEN',
            monedaDestino: 'USD',
            monto: 373.3,
            montoCambiado: 100,
            tipoCambio: 3.733,
            fecha: '2026-11-26T14:00:00.000Z',
          },
        ],
        meta: { total: 20, page: 2, limit: 10, totalPages: 2 },
      });

    const { wrapper } = await mountHistoryView('admin');

    const userIdInput = wrapper.find('#history-user-id');
    expect(userIdInput.exists()).toBe(true);

    await wrapper.find('[data-testid="pagination-next"]').trigger('click');
    await flushPromises();

    expect(spy).toHaveBeenCalledTimes(2);
    expect(wrapper.text()).toContain('Página 2 de 2');
    expect(wrapper.text()).toContain('S/ 373.30');
  });

  it('muestra estado vacío cuando no hay transacciones en el rango seleccionado', async () => {
    vi.spyOn(historyService, 'getHistory').mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 0 },
    });

    const { wrapper } = await mountHistoryView('user');

    expect(wrapper.find('[data-testid="history-empty"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('No se encontraron operaciones en este rango');
  });
});
