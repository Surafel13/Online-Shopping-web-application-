import apiClient, { requireApiValue } from './api';
import type { ApiResponse, AuthResult } from '../types/api';
import type { ILogin, IRegister } from '../types/user.types';

export const authService = {
  async login(payload: ILogin) {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>('/auth/login', {
      email: payload.email.trim(),
      password: payload.password,
    });
    return requireApiValue(data.result, 'authentication result');
  },

  async signup(payload: IRegister) {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>('/auth/signup', {
      username: payload.fullName.trim(),
      email: payload.email.trim(),
      password: payload.password,
    });
    return requireApiValue(data.result, 'authentication result');
  },

  async forgotPassword(email: string) {
    const { data } = await apiClient.post<ApiResponse>('/auth/forgot-password', {
      email: email.trim(),
    });
    return data.message ?? 'If an account with that email exists, a password reset link has been sent.';
  },

  async resetPassword(token: string, password: string) {
    const { data } = await apiClient.post<ApiResponse>('/auth/reset-password', {
      token,
      password,
    });
    return data.message ?? 'Password has been reset successfully.';
  },

  async exchangeGoogleCode(code: string) {
    const { data } = await apiClient.post<ApiResponse<AuthResult>>('/auth/google/exchange', {
      code,
    });
    return requireApiValue(data.result, 'authentication result');
  },
};
