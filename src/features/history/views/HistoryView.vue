<script setup lang="ts">
import { storeToRefs } from 'pinia';
import { computed } from 'vue';
import { useAuthStore } from '@/features/auth/stores/auth.store';
import HistoryFiltersBar from '@/features/history/components/HistoryFiltersBar.vue';
import HistoryTable from '@/features/history/components/HistoryTable.vue';
import { useAdminUsers } from '@/features/history/composables/useAdminUsers';
import { useTransactionHistory } from '@/features/history/composables/useTransactionHistory';
import AppBadge from '@/shared/components/AppBadge.vue';
import AppPagination from '@/shared/components/AppPagination.vue';
import AppShellLayout from '@/shared/layouts/AppShellLayout.vue';

const authStore = useAuthStore();
const { isAdmin } = storeToRefs(authStore);

const {
  users: adminUsers,
  isLoadingUsers,
  usersError,
  fetchUsers: fetchAdminUsers,
} = useAdminUsers({ isAdmin });

const {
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
} = useTransactionHistory({ isAdmin });

const activeTargetUserLabel = computed(() => {
  if (!activeTargetUserId.value) {
    return null;
  }

  const matched = adminUsers.value.find((item) => item.id === activeTargetUserId.value);
  return matched ? `${matched.nombre} (${matched.email})` : activeTargetUserId.value;
});
</script>

<template>
  <AppShellLayout>
    <div class="space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">
            Historial de operaciones
          </h1>
          <p class="mt-1 text-sm text-slate-600">
            Consulta tus solicitudes de cambio filtrando por rango de fechas en tu zona horaria local.
          </p>
        </div>

        <AppBadge v-if="activeTargetUserLabel" variant="amber">
          Consultando: {{ activeTargetUserLabel }}
        </AppBadge>
      </div>

      <HistoryFiltersBar
        :filters="filters"
        :is-admin="isAdmin"
        :admin-users="adminUsers"
        :is-loading-users="isLoadingUsers"
        :users-error="usersError"
        :is-loading="isLoading"
        :validation-error="validationError"
        @update:start-date="filters.startDate = $event"
        @update:end-date="filters.endDate = $event"
        @update:user-id="filters.userId = $event"
        @update:limit="changeLimit($event)"
        @preset="applyPreset($event)"
        @retry-users="fetchAdminUsers()"
        @submit="applyFilters"
      />

      <HistoryTable
        :items="items"
        :is-loading="isLoading"
        :error-message="errorMessage"
        @retry="fetchHistory"
      >
        <template #footer>
          <AppPagination
            :page="meta.page"
            :total-pages="meta.totalPages"
            :total="meta.total"
            :disabled="isLoading"
            @update:page="goToPage($event)"
          />
        </template>
      </HistoryTable>
    </div>
  </AppShellLayout>
</template>
