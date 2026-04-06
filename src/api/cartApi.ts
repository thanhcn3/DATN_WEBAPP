import axiosInstance from './axiosConfig';
import type { ApiResponse } from '../types';

export interface CartItemData {
  id: number;
  productId: string;
  productName: string;
  imageUrl?: string;
  brand?: string;
  quantity: number;
  price: number;
}

export interface CartData {
  cartId: string;
  items: CartItemData[];
}

export const getCart = () =>
  axiosInstance.get<ApiResponse<CartData>>('/cart');

export const addToCart = (productId: string, quantity: number, price: number) =>
  axiosInstance.post<ApiResponse<CartData>>('/cart/add', { productId, quantity, price });

export const updateCartItem = (itemId: number, quantity: number) =>
  axiosInstance.put<ApiResponse<CartData>>(`/cart/item/${itemId}`, { quantity });

export const removeCartItem = (itemId: number) =>
  axiosInstance.delete<ApiResponse<CartData>>(`/cart/item/${itemId}`);

export const clearCart = () =>
  axiosInstance.delete<ApiResponse<void>>('/cart/clear');
