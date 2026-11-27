<script setup lang="ts">
import { ChevronLeft, ChevronRight } from '@lucide/vue';

const props = defineProps<{
  page: number;
  totalPages: number;
  total: number;
  disabled?: boolean;
}>();

const emit = defineEmits<{
  'update:page': [page: number];
}>();

function goPrev(): void {
  if (props.page > 1 && !props.disabled) {
    emit('update:page', props.page - 1);
  }
}

function goNext(): void {
  if (props.page < props.totalPages && !props.disabled) {
    emit('update:page', props.page + 1);
  }
}
</script>

<template>
  <nav
    v-if="totalPages > 0"
    aria-label="Paginación de resultados"
    class="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 sm:px-6"
  >
    <p class="text-xs text-slate-600">
      Página <span class="font-semibold text-slate-900">{{ page }}</span> de
      <span class="font-semibold text-slate-900">{{ totalPages }}</span>
      · <span class="font-semibold text-slate-900">{{ total }}</span>
      {{ total === 1 ? 'operación' : 'operaciones' }}
    </p>

    <div class="flex items-center gap-2">
      <button
        type="button"
        data-testid="pagination-prev"
        :disabled="disabled || page <= 1"
        class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        @click="goPrev"
      >
        <ChevronLeft class="h-3.5 w-3.5" />
        <span>Anterior</span>
      </button>

      <button
        type="button"
        data-testid="pagination-next"
        :disabled="disabled || page >= totalPages"
        class="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        @click="goNext"
      >
        <span>Siguiente</span>
        <ChevronRight class="h-3.5 w-3.5" />
      </button>
    </div>
  </nav>
</template>
