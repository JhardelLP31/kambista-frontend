import { getCurrentInstance, onMounted, ref, type Ref } from 'vue';
import { normalizeApiError } from '@/core/http/api-error';
import type { AuthUser } from '@/core/storage/auth-storage';
import { historyService } from '@/features/history/services/history.service';

export interface UseAdminUsersOptions {
  isAdmin: Ref<boolean>;
  autoLoad?: boolean;
  limit?: number;
}

/**
 * Carga la lista de perfiles públicos desde GET /v1/users únicamente cuando el
 * usuario autenticado tiene rol admin, evitando peticiones 403 innecesarias.
 */
export function useAdminUsers(options: UseAdminUsersOptions) {
  const autoLoad = options.autoLoad ?? true;
  const limit = options.limit ?? 100;

  const users = ref<AuthUser[]>([]);
  const isLoadingUsers = ref(false);
  const usersError = ref<string | null>(null);

  async function fetchUsers(search?: string): Promise<void> {
    if (!options.isAdmin.value) {
      users.value = [];
      usersError.value = null;
      return;
    }

    isLoadingUsers.value = true;
    usersError.value = null;

    try {
      const trimmedSearch = search?.trim() || undefined;
      users.value = await historyService.listUsers({
        ...(trimmedSearch ? { search: trimmedSearch } : {}),
        limit,
      });
    } catch (error: unknown) {
      usersError.value = normalizeApiError(error).message;
    } finally {
      isLoadingUsers.value = false;
    }
  }

  if (autoLoad && getCurrentInstance()) {
    onMounted(() => {
      if (options.isAdmin.value) {
        void fetchUsers();
      }
    });
  }

  return {
    users,
    isLoadingUsers,
    usersError,
    fetchUsers,
  };
}
