import { httpClient } from '@/core/http/http-client';
import type {
  LoginPayload,
  LoginResponse,
  RegisterPayload,
  RegisterResponse,
} from '@/features/auth/types/auth.types';

export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    const { data } = await httpClient.post<RegisterResponse>('/v1/auth/register', payload);
    return data;
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await httpClient.post<LoginResponse>('/v1/auth/login', payload);
    return data;
  },
};
