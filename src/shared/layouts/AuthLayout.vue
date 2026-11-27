<script setup lang="ts">
import { ArrowLeftRight, Clock, ShieldCheck } from '@lucide/vue';

defineProps<{
  heading: string;
  subtitle: string;
}>();
</script>

<template>
  <div class="min-h-screen bg-slate-50 lg:grid lg:grid-cols-12">
    <aside
      class="relative flex flex-col justify-between overflow-hidden bg-brand-navy px-6 py-8 text-white lg:col-span-5 lg:px-12 lg:py-12"
    >
      <div
        class="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-mint/15 blur-3xl"
      />
      <div
        class="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-brand-indigo/25 blur-3xl"
      />

      <div class="relative z-10 flex items-center gap-3">
        <div
          class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-mint text-brand-navy shadow-sm"
        >
          <ArrowLeftRight class="h-5 w-5" />
        </div>
        <div>
          <span class="text-lg font-bold tracking-tight">Kambista</span>
          <span class="ml-2 rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium text-brand-mint">
            USD / PEN
          </span>
        </div>
      </div>

      <div class="relative z-10 my-8 hidden space-y-6 lg:block">
        <h2 class="text-3xl leading-tight font-bold tracking-tight">
          Cambia dólares y soles con tipo de cambio SUNAT en vivo.
        </h2>
        <p class="text-sm leading-relaxed text-slate-300">
          Opera en segundos, visualiza tu conversión antes de confirmar y consulta todo tu historial
          con precisión por fecha.
        </p>

        <ul class="space-y-3 text-sm text-slate-200">
          <li class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-brand-mint">
              <Clock class="h-4 w-4" />
            </span>
            <span>Cotización sincronizada cada 30 segundos</span>
          </li>
          <li class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-brand-mint">
              <ShieldCheck class="h-4 w-4" />
            </span>
            <span>Sesión protegida con JWT y renovación automática</span>
          </li>
        </ul>
      </div>

      <p class="relative z-10 hidden text-xs text-slate-400 lg:block">
        Plataforma de cambio digital · Reto Fullstack Kambista
      </p>
    </aside>

    <main class="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7">
      <div class="w-full max-w-md rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8">
        <header class="mb-6">
          <h1 class="text-2xl font-bold tracking-tight text-slate-900">{{ heading }}</h1>
          <p class="mt-1.5 text-sm text-slate-600">{{ subtitle }}</p>
        </header>
        <slot />
      </div>
    </main>
  </div>
</template>
