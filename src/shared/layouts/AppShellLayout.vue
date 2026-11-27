<script setup lang="ts">
import { ArrowLeftRight, History, LogOut, Menu, Shield, User, X } from '@lucide/vue';
import { ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.store';
import AppBadge from '@/shared/components/AppBadge.vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();
const mobileMenuOpen = ref(false);

const navLinks = [
  { name: 'exchange', label: 'Cambiar divisas', to: '/exchange', icon: ArrowLeftRight },
  { name: 'history', label: 'Historial', to: '/history', icon: History },
] as const;

async function handleLogout(): Promise<void> {
  authStore.logout();
  mobileMenuOpen.value = false;
  await router.push({ name: 'login' });
}
</script>

<template>
  <div class="min-h-screen bg-slate-50">
    <header class="sticky top-0 z-30 border-b border-white/10 bg-brand-navy text-white shadow-sm">
      <div class="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div class="flex items-center gap-8">
          <RouterLink
            to="/exchange"
            class="flex items-center gap-2.5 text-white transition hover:opacity-90"
          >
            <span
              class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-mint text-brand-navy"
            >
              <ArrowLeftRight class="h-4 w-4" />
            </span>
            <span class="text-lg font-bold tracking-tight">Kambista</span>
          </RouterLink>

          <nav class="hidden items-center gap-1 md:flex" aria-label="Navegación principal">
            <RouterLink
              v-for="item in navLinks"
              :key="item.name"
              :to="item.to"
              class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition"
              :class="
                route.name === item.name
                  ? 'bg-white/15 text-white'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              "
            >
              <component :is="item.icon" class="h-4 w-4" />
              <span>{{ item.label }}</span>
            </RouterLink>
          </nav>
        </div>

        <div class="hidden items-center gap-4 md:flex">
          <div v-if="authStore.user" class="flex items-center gap-2.5 text-right">
            <div class="leading-tight">
              <p class="text-sm font-semibold text-white">{{ authStore.user.nombre }}</p>
              <p class="text-xs text-slate-300">{{ authStore.user.email }}</p>
            </div>
            <AppBadge :variant="authStore.isAdmin ? 'amber' : 'mint'">
              <Shield v-if="authStore.isAdmin" class="h-3 w-3" />
              <User v-else class="h-3 w-3" />
              <span>{{ authStore.isAdmin ? 'Admin' : 'Cliente' }}</span>
            </AppBadge>
          </div>

          <button
            type="button"
            data-testid="logout-button"
            class="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/15"
            @click="handleLogout"
          >
            <LogOut class="h-4 w-4" />
            <span>Cerrar sesión</span>
          </button>
        </div>

        <button
          type="button"
          class="rounded-lg p-2 text-slate-200 transition hover:bg-white/10 md:hidden"
          aria-label="Abrir menú"
          @click="mobileMenuOpen = !mobileMenuOpen"
        >
          <X v-if="mobileMenuOpen" class="h-5 w-5" />
          <Menu v-else class="h-5 w-5" />
        </button>
      </div>

      <div v-if="mobileMenuOpen" class="border-t border-white/10 bg-brand-navy-light px-4 py-4 md:hidden">
        <nav class="space-y-1">
          <RouterLink
            v-for="item in navLinks"
            :key="item.name"
            :to="item.to"
            class="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium"
            :class="route.name === item.name ? 'bg-white/15 text-white' : 'text-slate-200'"
            @click="mobileMenuOpen = false"
          >
            <component :is="item.icon" class="h-4 w-4" />
            <span>{{ item.label }}</span>
          </RouterLink>
        </nav>

        <div class="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
          <div v-if="authStore.user" class="min-w-0">
            <p class="truncate text-sm font-semibold text-white">{{ authStore.user.nombre }}</p>
            <p class="truncate text-xs text-slate-300">{{ authStore.user.email }}</p>
          </div>
          <button
            type="button"
            data-testid="logout-button-mobile"
            class="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white"
            @click="handleLogout"
          >
            <LogOut class="h-3.5 w-3.5" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </div>
    </header>

    <main class="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <slot />
    </main>
  </div>
</template>
