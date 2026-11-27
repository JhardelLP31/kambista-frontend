<script setup lang="ts">
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from '@lucide/vue';
import { computed } from 'vue';

export type AlertVariant = 'error' | 'success' | 'warning' | 'info';

const props = withDefaults(
  defineProps<{
    variant?: AlertVariant;
    title?: string;
    message: string;
    dismissible?: boolean;
  }>(),
  {
    variant: 'info',
    title: undefined,
    dismissible: false,
  },
);

const emit = defineEmits<{
  dismiss: [];
}>();

const VARIANT_CLASSES: Record<AlertVariant, string> = {
  error: 'border-rose-200 bg-rose-50 text-rose-900',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-950',
  warning: 'border-amber-200 bg-amber-50 text-amber-950',
  info: 'border-indigo-200 bg-indigo-50 text-indigo-950',
};

const ICON_CLASSES: Record<AlertVariant, string> = {
  error: 'text-rose-600',
  success: 'text-emerald-600',
  warning: 'text-amber-600',
  info: 'text-indigo-600',
};

const iconComponent = computed(() => {
  switch (props.variant) {
    case 'error':
      return AlertCircle;
    case 'success':
      return CheckCircle2;
    case 'warning':
      return AlertTriangle;
    default:
      return Info;
  }
});

const ariaRole = computed(() =>
  props.variant === 'error' || props.variant === 'warning' ? 'alert' : 'status',
);
</script>

<template>
  <div
    :role="ariaRole"
    class="flex items-start gap-3 rounded-xl border px-4 py-3 text-sm"
    :class="VARIANT_CLASSES[variant]"
  >
    <component :is="iconComponent" class="mt-0.5 h-4 w-4 shrink-0" :class="ICON_CLASSES[variant]" />
    <div class="min-w-0 flex-1">
      <p v-if="title" class="font-semibold">{{ title }}</p>
      <p class="leading-relaxed">{{ message }}</p>
    </div>
    <button
      v-if="dismissible"
      type="button"
      aria-label="Cerrar aviso"
      class="rounded-md p-1 opacity-70 transition hover:bg-black/5 hover:opacity-100"
      @click="emit('dismiss')"
    >
      <X class="h-4 w-4" />
    </button>
  </div>
</template>
