import axiosInstance from './axiosConfig';
import type { ApiResponse, PageResponse, Product } from '../types';

export const getAllProducts = (params: {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: string;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>('/public/product/list', { params });

export const searchProducts = (params: {
  keyword: string;
  page?: number;
  pageSize?: number;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>('/public/product/search', { params });

export const getProductsByCategory = (categoryId: number, params: {
  page?: number;
  pageSize?: number;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>(`/public/product/category/${categoryId}`, { params });

export const filterByBrand = (params: {
  brand: string;
  page?: number;
  pageSize?: number;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>('/public/product/filter/brand', { params });

export const filterByPrice = (params: {
  minPrice: number;
  maxPrice: number;
  page?: number;
  pageSize?: number;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>('/public/product/filter/price', { params });

export const filterByCategoryAndPrice = (params: {
  categoryId: number;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  pageSize?: number;
}) => axiosInstance.get<ApiResponse<PageResponse<Product>>>('/public/product/filter/category-price', { params });

export const getProductById = (id: string) =>
  axiosInstance.get<ApiResponse<Product>>(`/public/product/${id}`);
