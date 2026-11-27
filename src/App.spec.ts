import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import App from '@/App.vue';
import { createAppRouter } from '@/core/router';
import { authStorage } from '@/core/storage/auth-storage';
import { exchangeService } from '@/features/exchange/services/exchange.service';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renderiza la pantalla de login cuando no existe sesión activa', async () => {
    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createAppRouter(createMemoryHistory(), pinia);

    await router.push('/');
    await router.isReady();

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router],
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Inicia sesión');
  });

  it('permite cerrar sesión desde el navbar de cualquier pantalla protegida', async () => {
    vi.spyOn(exchangeService, 'getLatestRate').mockResolvedValue({
      compra: 3.733,
      venta: 3.739,
      origen: 'SUNAT',
      moneda: 'USD',
      fecha: '2026-11-27',
      actualizadoEn: '2026-11-27T14:00:00.000Z',
    });

    authStorage.setSession({
      accessToken: 'jwt-access',
      refreshToken: 'jwt-refresh',
      user: {
        id: 'u-1',
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        rol: 'user',
      },
    });

    const pinia = createPinia();
    setActivePinia(pinia);
    const router = createAppRouter(createMemoryHistory(), pinia);

    await router.push('/exchange');
    await router.isReady();

    const wrapper = mount(App, {
      global: {
        plugins: [pinia, router],
      },
    });
    await flushPromises();

    expect(wrapper.text()).toContain('Juan Pérez');
    await wrapper.find('[data-testid="logout-button"]').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('login');
    expect(authStorage.getSession()).toBeNull();
    wrapper.unmount();
  });
});
