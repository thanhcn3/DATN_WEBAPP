import axiosInstance from './axiosConfig';
import type { Order, CreateOrderRequest, ApiResponse } from '../types';

export const createOrder = (data: CreateOrderRequest) =>
  axiosInstance.post<ApiResponse<Order>>('/order/create', data);

export const getMyOrders = () =>
  axiosInstance.get<ApiResponse<Order[]>>('/order/my-orders');

export const getOrderById = (orderId: string) =>
  axiosInstance.get<ApiResponse<Order>>(`/order/${orderId}`);

export const verifyVnpayReturn = (params: Record<string, string>) =>
  axiosInstance.get<ApiResponse<Order>>('/order/vnpay-verify', { params });
