import { beforeEach, describe, expect, it } from 'vitest';
import { authStorage, type StoredSession } from '@/core/storage/auth-storage';

const VALID_SESSION: StoredSession = {
  accessToken: 'access-token',
  refreshToken: 'refresh-token',
  user: {
    id: 'user-1',
    nombre: 'Juan Pérez',
    email: 'juan@example.com',
    rol: 'user',
  },
};

describe('authStorage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persiste y recupera una sesión válida', () => {
    authStorage.setSession(VALID_SESSION);
    expect(authStorage.getSession()).toEqual(VALID_SESSION);
  });

  it('limpia y devuelve null cuando el JSON almacenado está corrupto o es inválido', () => {
    localStorage.setItem('kambista.session', '{broken-json');
    expect(authStorage.getSession()).toBeNull();
    expect(localStorage.getItem('kambista.session')).toBeNull();

    localStorage.setItem(
      'kambista.session',
      JSON.stringify({
        accessToken: 'abc',
        refreshToken: 'def',
        user: { id: 'u1', nombre: 'Test', email: 'a@b.com', rol: 'superadmin' },
      }),
    );
    expect(authStorage.getSession()).toBeNull();
    expect(localStorage.getItem('kambista.session')).toBeNull();
  });

  it('elimina la sesión al invocar clearSession', () => {
    authStorage.setSession(VALID_SESSION);
    authStorage.clearSession();
    expect(authStorage.getSession()).toBeNull();
  });
});
