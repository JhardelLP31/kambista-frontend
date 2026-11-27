import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import { createAppRouter } from '@/core/router';
import { authStorage } from '@/core/storage/auth-storage';
import { exchangeService } from '@/features/exchange/services/exchange.service';
import ExchangeView from '@/features/exchange/views/ExchangeView.vue';

const SAMPLE_RATE = {
  compra: 3.733,
  venta: 3.739,
  origen: 'SUNAT',
  moneda: 'USD',
  fecha: '2026-11-27',
  actualizadoEn: '2026-11-27T14:00:00.000Z',
};

async function mountExchangeView() {
  authStorage.setSession({
    accessToken: 'jwt-access',
    refreshToken: 'jwt-refresh',
    user: {
      id: 'user-1',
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

  const wrapper = mount(ExchangeView, {
    global: {
      plugins: [pinia, router],
    },
  });

  await flushPromises();
  return { wrapper, router };
}

describe('ExchangeView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('muestra cotización en vivo y calcula vista previa al invertir monedas USD <-> PEN', async () => {
    vi.spyOn(exchangeService, 'getLatestRate').mockResolvedValue(SAMPLE_RATE);

    const { wrapper } = await mountExchangeView();

    expect(wrapper.text()).toContain('3.733');
    expect(wrapper.text()).toContain('3.739');

    await wrapper.find('#exchange-amount').setValue('100');
    expect(wrapper.find('[data-testid="exchange-preview-amount"]').text()).toBe('S/ 373.90');

    await wrapper.find('[data-testid="swap-currencies-button"]').trigger('click');
    await wrapper.find('#exchange-amount').setValue('373.3');
    expect(wrapper.find('[data-testid="exchange-preview-amount"]').text()).toBe('$ 100.00');
  });

  it('valida monedas iguales y monto con más de 2 decimales sin enviar petición', async () => {
    vi.spyOn(exchangeService, 'getLatestRate').mockResolvedValue(SAMPLE_RATE);
    const createSpy = vi.spyOn(exchangeService, 'createTransaction');

    const { wrapper } = await mountExchangeView();

    await wrapper.find('#exchange-amount').setValue('10.123');
    await wrapper.find('#destination-currency').setValue('USD');
    await wrapper.find('form').trigger('submit');

    expect(createSpy).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('El monto admite como máximo 2 decimales.');
    expect(wrapper.text()).toContain('Las monedas de origen y destino no pueden ser iguales.');
  });

  it('envía operación válida y muestra comprobante de transacción', async () => {
    vi.spyOn(exchangeService, 'getLatestRate').mockResolvedValue(SAMPLE_RATE);
    const createSpy = vi.spyOn(exchangeService, 'createTransaction').mockResolvedValue({
      id: 'tx-abcdef12',
      monedaOrigen: 'USD',
      monedaDestino: 'PEN',
      monto: 100,
      montoCambiado: 373.9,
      tipoCambio: 3.739,
      fecha: '2026-11-27T15:00:00.000Z',
    });

    const { wrapper } = await mountExchangeView();

    await wrapper.find('#exchange-amount').setValue('100');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(createSpy).toHaveBeenCalledWith({
      monedaOrigen: 'USD',
      monedaDestino: 'PEN',
      monto: 100,
    });
    expect(wrapper.find('[data-testid="transaction-receipt"]').exists()).toBe(true);
    expect(wrapper.text()).toContain('Operación realizada con éxito');
    expect(wrapper.text()).toContain('S/ 373.90');
  });
});
