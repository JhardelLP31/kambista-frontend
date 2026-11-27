<script setup lang="ts">
export type BadgeVariant = 'neutral' | 'mint' | 'navy' | 'indigo' | 'amber';

withDefaults(
  defineProps<{
    variant?: BadgeVariant;
  }>(),
  {
    variant: 'neutral',
  },
);

const VARIANT_STYLES: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  mint: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  navy: 'bg-brand-navy text-white ring-brand-navy-light',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200',
};
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset"
    :class="VARIANT_STYLES[variant]"
  >
    <slot />
  </span>
</template>
