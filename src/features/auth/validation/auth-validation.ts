import type { LoginPayload, RegisterPayload } from '@/features/auth/types/auth.types';

export type LoginFieldErrors = Partial<Record<keyof LoginPayload, string>>;
export type RegisterFieldErrors = Partial<Record<keyof RegisterPayload, string>>;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (!trimmed) {
    return 'El email es obligatorio.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Ingresa un correo electrónico válido.';
  }
  return undefined;
}

export function validateLoginForm(payload: LoginPayload): LoginFieldErrors {
  const errors: LoginFieldErrors = {};

  const emailError = validateEmail(payload.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!payload.password || payload.password.trim().length === 0) {
    errors.password = 'La contraseña es obligatoria.';
  }

  return errors;
}

export function validateRegisterForm(payload: RegisterPayload): RegisterFieldErrors {
  const errors: RegisterFieldErrors = {};
  const trimmedName = payload.nombre.trim();

  if (!trimmedName) {
    errors.nombre = 'El nombre es obligatorio.';
  } else if (trimmedName.length < 2) {
    errors.nombre = 'El nombre debe tener al menos 2 caracteres.';
  } else if (trimmedName.length > 100) {
    errors.nombre = 'El nombre no puede superar los 100 caracteres.';
  }

  const emailError = validateEmail(payload.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!payload.password) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (payload.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  } else if (payload.password.length > 72) {
    errors.password = 'La contraseña no puede superar los 72 caracteres.';
  }

  return errors;
}

export function hasValidationErrors<T extends Record<string, string | undefined>>(
  errors: T,
): boolean {
  return Object.values(errors).some((message) => Boolean(message));
}
