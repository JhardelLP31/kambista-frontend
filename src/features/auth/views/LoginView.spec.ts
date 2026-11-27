import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import { ApiError } from '@/core/http/api-error';
import { createAppRouter } from '@/core/router';
import { authService } from '@/features/auth/services/auth.service';
import LoginView from '@/features/auth/views/LoginView.vue';

async function mountLoginView(initialPath = '/login') {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createAppRouter(createMemoryHistory(), pinia);

  await router.push(initialPath);
  await router.isReady();

  const wrapper = mount(LoginView, {
    global: {
      plugins: [pinia, router],
    },
  });

  return { wrapper, router };
}

describe('LoginView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('muestra aviso de confirmación cuando llega desde registro exitoso', async () => {
    const { wrapper } = await mountLoginView('/login?registered=1&email=juan@example.com');

    expect(wrapper.text()).toContain('Cuenta creada correctamente');
    const emailInput = wrapper.find('#login-email').element as HTMLInputElement;
    expect(emailInput.value).toBe('juan@example.com');
  });

  it('muestra errores de validación locales y no llama a la API si el formulario está vacío', async () => {
    const loginSpy = vi.spyOn(authService, 'login');
    const { wrapper } = await mountLoginView();

    await wrapper.find('form').trigger('submit');

    expect(loginSpy).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('El email es obligatorio.');
    expect(wrapper.text()).toContain('La contraseña es obligatoria.');
  });

  it('inicia sesión y redirige a la ruta destino cuando las credenciales son válidas', async () => {
    vi.spyOn(authService, 'login').mockResolvedValue({
      access_token: 'jwt-access',
      refresh_token: 'jwt-refresh',
      usuario: {
        id: 'u-1',
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        rol: 'user',
      },
    });

    const { wrapper, router } = await mountLoginView('/login?redirect=/history');

    await wrapper.find('#login-email').setValue('juan@example.com');
    await wrapper.find('#login-password').setValue('password123');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    await vi.waitFor(() => {
      expect(router.currentRoute.value.fullPath).toBe('/history');
    });
  });

  it('muestra el mensaje de error normalizado cuando la API rechaza las credenciales', async () => {
    vi.spyOn(authService, 'login').mockRejectedValue(
      new ApiError({
        message: 'Credenciales inválidas',
        statusCode: 401,
        code: 'UNAUTHORIZED',
      }),
    );

    const { wrapper } = await mountLoginView();

    await wrapper.find('#login-email').setValue('juan@example.com');
    await wrapper.find('#login-password').setValue('wrongpass');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('Credenciales inválidas');
  });
});
