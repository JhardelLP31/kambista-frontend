import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory } from 'vue-router';
import { ApiError } from '@/core/http/api-error';
import { createAppRouter } from '@/core/router';
import { authService } from '@/features/auth/services/auth.service';
import RegisterView from '@/features/auth/views/RegisterView.vue';

async function mountRegisterView() {
  const pinia = createPinia();
  setActivePinia(pinia);
  const router = createAppRouter(createMemoryHistory(), pinia);

  await router.push('/register');
  await router.isReady();

  const wrapper = mount(RegisterView, {
    global: {
      plugins: [pinia, router],
    },
  });

  return { wrapper, router };
}

describe('RegisterView', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('muestra errores de validación y no envía petición cuando hay datos inválidos', async () => {
    const registerSpy = vi.spyOn(authService, 'register');
    const { wrapper } = await mountRegisterView();

    await wrapper.find('#register-name').setValue('J');
    await wrapper.find('#register-email').setValue('correo-invalido');
    await wrapper.find('#register-password').setValue('123');
    await wrapper.find('form').trigger('submit');

    expect(registerSpy).not.toHaveBeenCalled();
    expect(wrapper.text()).toContain('El nombre debe tener al menos 2 caracteres.');
    expect(wrapper.text()).toContain('Ingresa un correo electrónico válido.');
    expect(wrapper.text()).toContain('La contraseña debe tener al menos 6 caracteres.');
  });

  it('registra al usuario y redirige a /login con registered=1', async () => {
    const registerSpy = vi.spyOn(authService, 'register').mockResolvedValue({
      id: 'user-1',
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      rol: 'user',
    });

    const { wrapper, router } = await mountRegisterView();

    await wrapper.find('#register-name').setValue('Juan Pérez');
    await wrapper.find('#register-email').setValue('juan@example.com');
    await wrapper.find('#register-password').setValue('password123');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(registerSpy).toHaveBeenCalledWith({
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      password: 'password123',
    });

    await vi.waitFor(() => {
      expect(router.currentRoute.value.name).toBe('login');
      expect(router.currentRoute.value.query.registered).toBe('1');
      expect(router.currentRoute.value.query.email).toBe('juan@example.com');
    });
  });

  it('muestra error de conflicto cuando el email ya se encuentra registrado', async () => {
    vi.spyOn(authService, 'register').mockRejectedValue(
      new ApiError({
        message: 'El email ya se encuentra registrado',
        statusCode: 409,
        code: 'CONFLICT',
      }),
    );

    const { wrapper } = await mountRegisterView();

    await wrapper.find('#register-name').setValue('Juan Pérez');
    await wrapper.find('#register-email').setValue('juan@example.com');
    await wrapper.find('#register-password').setValue('password123');
    await wrapper.find('form').trigger('submit');
    await flushPromises();

    expect(wrapper.text()).toContain('El email ya se encuentra registrado');
  });
});
