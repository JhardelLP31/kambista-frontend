import type { AuthUser } from '@/core/storage/auth-storage';

export interface RegisterPayload {
  nombre: string;
  email: string;
  password: string;
}

export type RegisterResponse = AuthUser;

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  refresh_token: string;
  usuario: AuthUser;
}
