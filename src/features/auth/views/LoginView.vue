<script setup lang="ts">
import { Eye, EyeOff, Loader2 } from '@lucide/vue';
import { computed, reactive, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { normalizeApiError } from '@/core/http/api-error';
import { useAuthStore } from '@/features/auth/stores/auth.store';
import {
  hasValidationErrors,
  validateLoginForm,
  type LoginFieldErrors,
} from '@/features/auth/validation/auth-validation';
import AppAlert from '@/shared/components/AppAlert.vue';
import AuthLayout from '@/shared/layouts/AuthLayout.vue';

const authStore = useAuthStore();
const router = useRouter();
const route = useRoute();

const initialEmail = typeof route.query.email === 'string' ? route.query.email : '';

const form = reactive({
  email: initialEmail,
  password: '',
});

const showPassword = ref(false);
const isSubmitting = ref(false);
const apiErrorMessage = ref<string | null>(null);
const fieldErrors = ref<LoginFieldErrors>({});

const infoBanner = computed(() => {
  if (route.query.registered === '1') {
    return {
      variant: 'success' as const,
      message: 'Cuenta creada correctamente. Ingresa tus credenciales para continuar.',
    };
  }
  if (route.query.expired === '1') {
    return {
      variant: 'warning' as const,
      message: 'Tu sesión expiró por seguridad. Inicia sesión nuevamente.',
    };
  }
  return null;
});

function clearFieldError(field: keyof LoginFieldErrors): void {
  if (fieldErrors.value[field]) {
    fieldErrors.value = { ...fieldErrors.value, [field]: undefined };
  }
  if (apiErrorMessage.value) {
    apiErrorMessage.value = null;
  }
}

function resolveSafeRedirect(): string {
  const redirect = route.query.redirect;
  if (typeof redirect === 'string' && redirect.startsWith('/') && !redirect.startsWith('//')) {
    return redirect;
  }
  return '/exchange';
}

async function handleSubmit(): Promise<void> {
  apiErrorMessage.value = null;
  const errors = validateLoginForm(form);
  fieldErrors.value = errors;

  if (hasValidationErrors(errors)) {
    return;
  }

  isSubmitting.value = true;
  try {
    await authStore.login(form);
    await router.push(resolveSafeRedirect());
  } catch (error: unknown) {
    apiErrorMessage.value = normalizeApiError(error).message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <AuthLayout
    heading="Inicia sesión"
    subtitle="Accede a tu cuenta para operar cambios USD / PEN en tiempo real."
  >
    <div class="space-y-5">
      <AppAlert
        v-if="infoBanner"
        :variant="infoBanner.variant"
        :message="infoBanner.message"
      />

      <AppAlert
        v-if="apiErrorMessage"
        variant="error"
        :message="apiErrorMessage"
        dismissible
        @dismiss="apiErrorMessage = null"
      />

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="login-email" class="block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="login-email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            placeholder="juan@example.com"
            class="mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
            :class="
              fieldErrors.email
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-brand-indigo focus:ring-indigo-100'
            "
            @input="clearFieldError('email')"
          />
          <p v-if="fieldErrors.email" class="mt-1.5 text-xs font-medium text-rose-600">
            {{ fieldErrors.email }}
          </p>
        </div>

        <div>
          <label for="login-password" class="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <div class="relative mt-1.5">
            <input
              id="login-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="current-password"
              placeholder="••••••••"
              class="block w-full rounded-xl border bg-white py-2.5 pr-10 pl-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
              :class="
                fieldErrors.password
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                  : 'border-slate-300 focus:border-brand-indigo focus:ring-indigo-100'
              "
              @input="clearFieldError('password')"
            />
            <button
              type="button"
              :aria-label="showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'"
              class="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
              @click="showPassword = !showPassword"
            >
              <EyeOff v-if="showPassword" class="h-4 w-4" />
              <Eye v-else class="h-4 w-4" />
            </button>
          </div>
          <p v-if="fieldErrors.password" class="mt-1.5 text-xs font-medium text-rose-600">
            {{ fieldErrors.password }}
          </p>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-navy-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" />
          <span>{{ isSubmitting ? 'Ingresando...' : 'Iniciar sesión' }}</span>
        </button>
      </form>

      <p class="border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
        ¿Aún no tienes cuenta?
        <RouterLink to="/register" class="font-semibold text-brand-indigo hover:underline">
          Regístrate aquí
        </RouterLink>
      </p>
    </div>
  </AuthLayout>
</template>
