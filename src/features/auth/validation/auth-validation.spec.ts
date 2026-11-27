import { describe, expect, it } from 'vitest';
import {
  hasValidationErrors,
  validateLoginForm,
  validateRegisterForm,
} from '@/features/auth/validation/auth-validation';

describe('auth-validation', () => {
  describe('validateLoginForm', () => {
    it('rechaza campos vacíos y correo con formato inválido', () => {
      const emptyErrors = validateLoginForm({ email: '', password: '   ' });
      expect(emptyErrors.email).toBe('El email es obligatorio.');
      expect(emptyErrors.password).toBe('La contraseña es obligatoria.');
      expect(hasValidationErrors(emptyErrors)).toBe(true);

      const invalidEmailErrors = validateLoginForm({ email: 'juan@', password: 'secret' });
      expect(invalidEmailErrors.email).toBe('Ingresa un correo electrónico válido.');
      expect(invalidEmailErrors.password).toBeUndefined();
    });

    it('acepta credenciales válidas', () => {
      const errors = validateLoginForm({
        email: '  juan@example.com ',
        password: 'password123',
      });
      expect(hasValidationErrors(errors)).toBe(false);
    });
  });

  describe('validateRegisterForm', () => {
    it('exige nombre entre 2 y 100 caracteres', () => {
      expect(
        validateRegisterForm({
          nombre: 'A',
          email: 'juan@example.com',
          password: 'password123',
        }).nombre,
      ).toBe('El nombre debe tener al menos 2 caracteres.');

      expect(
        validateRegisterForm({
          nombre: 'X'.repeat(101),
          email: 'juan@example.com',
          password: 'password123',
        }).nombre,
      ).toBe('El nombre no puede superar los 100 caracteres.');
    });

    it('exige contraseña entre 6 y 72 caracteres', () => {
      expect(
        validateRegisterForm({
          nombre: 'Juan Pérez',
          email: 'juan@example.com',
          password: '12345',
        }).password,
      ).toBe('La contraseña debe tener al menos 6 caracteres.');

      expect(
        validateRegisterForm({
          nombre: 'Juan Pérez',
          email: 'juan@example.com',
          password: 'a'.repeat(73),
        }).password,
      ).toBe('La contraseña no puede superar los 72 caracteres.');
    });

    it('aprueba datos válidos de registro', () => {
      const errors = validateRegisterForm({
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        password: 'password123',
      });
      expect(hasValidationErrors(errors)).toBe(false);
    });
  });
});
