import { describe, expect, it, vi } from 'vitest';
import { ref } from 'vue';
import { ApiError } from '@/core/http/api-error';
import { useAdminUsers } from '@/features/history/composables/useAdminUsers';
import { historyService } from '@/features/history/services/history.service';

describe('useAdminUsers', () => {
  it('no consulta GET /v1/users cuando el usuario no es admin', async () => {
    const spy = vi.spyOn(historyService, 'listUsers');
    const composable = useAdminUsers({ isAdmin: ref(false), autoLoad: false });

    await composable.fetchUsers();

    expect(spy).not.toHaveBeenCalled();
    expect(composable.users.value).toEqual([]);
  });

  it('carga usuarios públicos desde GET /v1/users cuando isAdmin es true', async () => {
    const spy = vi.spyOn(historyService, 'listUsers').mockResolvedValue([
      {
        id: 'u-2',
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        rol: 'user',
      },
    ]);

    const composable = useAdminUsers({ isAdmin: ref(true), autoLoad: false });
    await composable.fetchUsers(' juan ');

    expect(spy).toHaveBeenCalledWith({ search: 'juan', limit: 100 });
    expect(composable.users.value).toHaveLength(1);
    expect(composable.usersError.value).toBeNull();
  });

  it('expone mensaje de error normalizado si falla la carga de usuarios', async () => {
    vi.spyOn(historyService, 'listUsers').mockRejectedValue(
      new ApiError({
        message: 'Acceso restringido al rol admin',
        statusCode: 403,
        code: 'FORBIDDEN',
      }),
    );

    const composable = useAdminUsers({ isAdmin: ref(true), autoLoad: false });
    await composable.fetchUsers();

    expect(composable.usersError.value).toBe('Acceso restringido al rol admin');
  });
});
