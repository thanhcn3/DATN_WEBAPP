import axiosInstance from './axiosConfig';
import type { ApiResponse, Category } from '../types';

export const getRootCategories = () =>
  axiosInstance.get<ApiResponse<Category[]>>('/public/category/hierarchy/root');
