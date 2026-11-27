<script setup lang="ts">
import { Eye, EyeOff, Loader2 } from '@lucide/vue';
import { reactive, ref } from 'vue';
import { RouterLink, useRouter } from 'vue-router';
import { normalizeApiError } from '@/core/http/api-error';
import { useAuthStore } from '@/features/auth/stores/auth.store';
import {
  hasValidationErrors,
  validateRegisterForm,
  type RegisterFieldErrors,
} from '@/features/auth/validation/auth-validation';
import AppAlert from '@/shared/components/AppAlert.vue';
import AuthLayout from '@/shared/layouts/AuthLayout.vue';

const authStore = useAuthStore();
const router = useRouter();

const form = reactive({
  nombre: '',
  email: '',
  password: '',
});

const showPassword = ref(false);
const isSubmitting = ref(false);
const apiErrorMessage = ref<string | null>(null);
const fieldErrors = ref<RegisterFieldErrors>({});

function clearFieldError(field: keyof RegisterFieldErrors): void {
  if (fieldErrors.value[field]) {
    fieldErrors.value = { ...fieldErrors.value, [field]: undefined };
  }
  if (apiErrorMessage.value) {
    apiErrorMessage.value = null;
  }
}

async function handleSubmit(): Promise<void> {
  apiErrorMessage.value = null;
  const errors = validateRegisterForm(form);
  fieldErrors.value = errors;

  if (hasValidationErrors(errors)) {
    return;
  }

  isSubmitting.value = true;
  try {
    await authStore.register(form);
    await router.push({
      name: 'login',
      query: {
        registered: '1',
        email: form.email.trim(),
      },
    });
  } catch (error: unknown) {
    apiErrorMessage.value = normalizeApiError(error).message;
  } finally {
    isSubmitting.value = false;
  }
}
</script>

<template>
  <AuthLayout
    heading="Crea tu cuenta"
    subtitle="Regístrate en segundos para consultar el tipo de cambio SUNAT y operar."
  >
    <div class="space-y-5">
      <AppAlert
        v-if="apiErrorMessage"
        variant="error"
        :message="apiErrorMessage"
        dismissible
        @dismiss="apiErrorMessage = null"
      />

      <form class="space-y-4" novalidate @submit.prevent="handleSubmit">
        <div>
          <label for="register-name" class="block text-sm font-medium text-slate-700">
            Nombre completo
          </label>
          <input
            id="register-name"
            v-model="form.nombre"
            type="text"
            autocomplete="name"
            placeholder="Juan Pérez"
            class="mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2"
            :class="
              fieldErrors.nombre
                ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                : 'border-slate-300 focus:border-brand-indigo focus:ring-indigo-100'
            "
            @input="clearFieldError('nombre')"
          />
          <p v-if="fieldErrors.nombre" class="mt-1.5 text-xs font-medium text-rose-600">
            {{ fieldErrors.nombre }}
          </p>
        </div>

        <div>
          <label for="register-email" class="block text-sm font-medium text-slate-700">
            Correo electrónico
          </label>
          <input
            id="register-email"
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
          <label for="register-password" class="block text-sm font-medium text-slate-700">
            Contraseña
          </label>
          <div class="relative mt-1.5">
            <input
              id="register-password"
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              autocomplete="new-password"
              placeholder="Mínimo 6 caracteres"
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
          <p v-else class="mt-1 text-xs text-slate-500">Entre 6 y 72 caracteres.</p>
        </div>

        <button
          type="submit"
          :disabled="isSubmitting"
          class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-navy px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-navy-light disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Loader2 v-if="isSubmitting" class="h-4 w-4 animate-spin" />
          <span>{{ isSubmitting ? 'Creando cuenta...' : 'Crear cuenta' }}</span>
        </button>
      </form>

      <p class="border-t border-slate-100 pt-4 text-center text-sm text-slate-600">
        ¿Ya tienes cuenta?
        <RouterLink to="/login" class="font-semibold text-brand-indigo hover:underline">
          Inicia sesión
        </RouterLink>
      </p>
    </div>
  </AuthLayout>
</template>
