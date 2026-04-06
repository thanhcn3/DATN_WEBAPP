import axiosInstance from './axiosConfig';
import type { ApiResponse } from '../types';

export interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  orderId?: string;
  createdAt: string;
  isRead: boolean;
}

export const notificationApi = {
  getMyList: (limit = 20) =>
    axiosInstance.get<ApiResponse<NotificationItem[]>>('/notification/my', {
      params: { limit },
    }),

  getMyUnreadCount: () =>
    axiosInstance.get<ApiResponse<{ unreadCount: number }>>('/notification/my/unread-count'),

  markMyAsRead: (id: string) =>
    axiosInstance.put<ApiResponse<null>>(`/notification/my/${id}/read`),

  markAllMyAsRead: () =>
    axiosInstance.put<ApiResponse<null>>('/notification/my/read-all'),
};
