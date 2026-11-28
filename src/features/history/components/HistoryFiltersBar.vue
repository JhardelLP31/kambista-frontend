<script setup lang="ts">
import { Calendar, Search, Shield } from '@lucide/vue';
import type { AuthUser } from '@/core/storage/auth-storage';
import type {
  DateRangePreset,
  HistoryFilterState,
} from '@/features/history/types/history.types';
import AppAlert from '@/shared/components/AppAlert.vue';

defineProps<{
  filters: HistoryFilterState;
  isAdmin: boolean;
  adminUsers: AuthUser[];
  isLoadingUsers: boolean;
  usersError: string | null;
  isLoading: boolean;
  validationError: string | null;
}>();

const emit = defineEmits<{
  'update:startDate': [value: string];
  'update:endDate': [value: string];
  'update:userId': [value: string];
  'update:limit': [value: number];
  preset: [value: DateRangePreset];
  retryUsers: [];
  submit: [];
}>();

const PRESETS: { id: DateRangePreset; label: string }[] = [
  { id: 'today', label: 'Hoy' },
  { id: '7d', label: 'Últimos 7 días' },
  { id: 'month', label: 'Este mes' },
];
</script>

<template>
  <section class="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
    <div class="mb-4 flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-2 text-sm font-semibold text-slate-900">
        <Calendar class="h-4 w-4 text-brand-indigo" />
        <span>Filtros de búsqueda</span>
      </div>

      <div class="flex flex-wrap items-center gap-1.5">
        <button
          v-for="item in PRESETS"
          :key="item.id"
          type="button"
          :disabled="isLoading"
          class="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-brand-indigo hover:bg-indigo-50/60 hover:text-brand-indigo disabled:opacity-60"
          @click="emit('preset', item.id)"
        >
          {{ item.label }}
        </button>
      </div>
    </div>

    <AppAlert v-if="validationError" class="mb-4" variant="warning" :message="validationError" />

    <form class="grid gap-4 sm:grid-cols-2 lg:grid-cols-12" novalidate @submit.prevent="emit('submit')">
      <div class="lg:col-span-3">
        <label for="history-start-date" class="block text-xs font-medium text-slate-600">
          Fecha inicio
        </label>
        <input
          id="history-start-date"
          :value="filters.startDate"
          type="date"
          class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-indigo focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          @input="emit('update:startDate', ($event.target as HTMLInputElement).value)"
        />
      </div>

      <div class="lg:col-span-3">
        <label for="history-end-date" class="block text-xs font-medium text-slate-600">
          Fecha fin
        </label>
        <input
          id="history-end-date"
          :value="filters.endDate"
          type="date"
          class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-indigo focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          @input="emit('update:endDate', ($event.target as HTMLInputElement).value)"
        />
      </div>

      <div v-if="isAdmin" class="lg:col-span-3">
        <label
          for="history-user-id"
          class="flex items-center gap-1.5 text-xs font-medium text-slate-600"
        >
          <Shield class="h-3.5 w-3.5 text-amber-600" />
          <span>Cliente / Usuario (Admin)</span>
        </label>
        <select
          id="history-user-id"
          :value="filters.userId"
          :disabled="isLoadingUsers && adminUsers.length === 0"
          class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-indigo focus:ring-2 focus:ring-indigo-100 focus:outline-none disabled:bg-slate-50"
          @change="emit('update:userId', ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Mi propio historial</option>
          <option v-if="isLoadingUsers && adminUsers.length === 0" disabled value="">
            Cargando usuarios...
          </option>
          <option v-for="client in adminUsers" :key="client.id" :value="client.id">
            {{ client.nombre }} — {{ client.email }} ({{ client.rol }})
          </option>
        </select>
        <p v-if="usersError" class="mt-1 text-xs text-rose-600">
          No se pudo cargar usuarios.
          <button type="button" class="font-semibold underline" @click="emit('retryUsers')">
            Reintentar
          </button>
        </p>
      </div>

      <div :class="isAdmin ? 'lg:col-span-1' : 'lg:col-span-3'">
        <label for="history-limit" class="block text-xs font-medium text-slate-600">
          Por página
        </label>
        <select
          id="history-limit"
          :value="filters.limit"
          class="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-indigo focus:ring-2 focus:ring-indigo-100 focus:outline-none"
          @change="emit('update:limit', Number(($event.target as HTMLSelectElement).value))"
        >
          <option :value="10">10</option>
          <option :value="20">20</option>
          <option :value="50">50</option>
        </select>
      </div>

      <div class="flex items-end" :class="isAdmin ? 'lg:col-span-2' : 'lg:col-span-3'">
        <button
          type="submit"
          data-testid="history-search-button"
          :disabled="isLoading"
          class="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-brand-navy-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Search class="h-4 w-4" />
          <span>{{ isLoading ? 'Buscando...' : 'Consultar' }}</span>
        </button>
      </div>
    </form>
  </section>
</template>
