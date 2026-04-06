import axiosInstance from './axiosConfig';
import type { LoginRequest, RegisterRequest, AuthResponse, ApiResponse, UserInfo } from '../types';

export const login = (data: LoginRequest) =>
  axiosInstance.post<AuthResponse>('/public/auth/login', data);

export const register = (data: RegisterRequest) =>
  axiosInstance.post('/public/auth/register', data);

export const logout = () =>
  axiosInstance.post('/public/auth/logout');

export const getMe = () =>
  axiosInstance.get<ApiResponse<{ userId: string; username: string; email: string; fullName: string; phone?: string }>>('/user/me');
