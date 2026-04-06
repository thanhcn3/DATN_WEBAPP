import axiosInstance from './axiosConfig';
import type {
  ApiResponse,
  ChatMessage,
  ChatRoom,
  ChatUnreadCountResponse,
  HandoffRequest,
  HandoffResponse,
  SendChatMessageRequest,
} from '../types';

interface BackendChatRoom {
  roomId: string;
  userId: string;
  userName?: string;
  userFullName?: string;
  adminId?: string;
  adminName?: string;
  status: 'OPEN' | 'CLOSED';
  handoffRequested?: boolean;
  handoffAt?: string;
  lastMessage?: string;
  lastMessageAt?: string;
  unreadUserCount: number;
  unreadAdminCount: number;
  createdAt: string;
  updatedAt: string;
}

interface BackendChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderRole: 'USER' | 'ADMIN';
  messageType?: 'USER' | 'ADMIN' | 'BOT' | 'SYSTEM';
  senderName: string;
  content: string;
  isRead: boolean;
  createdAt: string;
}

const mapRoom = (room: BackendChatRoom): ChatRoom => ({
  id: room.roomId,
  userId: room.userId,
  userUsername: room.userName,
  userFullName: room.userFullName,
  adminId: room.adminId,
  adminName: room.adminName,
  status: room.status,
  handoffRequested: room.handoffRequested ?? false,
  handoffAt: room.handoffAt,
  lastMessage: room.lastMessage,
  lastMessageAt: room.lastMessageAt,
  unreadUserCount: room.unreadUserCount,
  unreadAdminCount: room.unreadAdminCount,
  createdAt: room.createdAt,
  updatedAt: room.updatedAt,
});

const mapMessage = (message: BackendChatMessage): ChatMessage => ({
  id: message.id,
  roomId: message.roomId,
  senderId: message.senderId,
  senderRole: message.senderRole,
  messageType: message.messageType ?? (message.senderRole === 'ADMIN' ? 'ADMIN' : 'USER'),
  senderName: message.senderName,
  content: message.content,
  read: message.isRead,
  createdAt: message.createdAt,
});

export const chatApi = {
  createOrGetMyRoom: async () => {
    const response = await axiosInstance.post<ApiResponse<BackendChatRoom>>('/chat/my-room/create');

    return {
      ...response,
      data: {
        ...response.data,
        data: mapRoom(response.data.data),
      },
    };
  },

  getMyRoom: async () => {
    const response = await axiosInstance.get<ApiResponse<BackendChatRoom>>('/chat/my-room');

    return {
      ...response,
      data: {
        ...response.data,
        data: mapRoom(response.data.data),
      },
    };
  },

  getMyRoomMessages: async (limit = 100) => {
    const response = await axiosInstance.get<ApiResponse<BackendChatMessage[]>>('/chat/my-room/messages', {
      params: { limit },
    });

    return {
      ...response,
      data: {
        ...response.data,
        data: (response.data.data ?? []).map(mapMessage),
      },
    };
  },

  sendMyMessage: async (payload: SendChatMessageRequest) => {
    const response = await axiosInstance.post<ApiResponse<BackendChatMessage>>('/chat/my-room/messages', payload);

    return {
      ...response,
      data: {
        ...response.data,
        data: mapMessage(response.data.data),
      },
    };
  },

  markMyRoomAsRead: () =>
    axiosInstance.put<ApiResponse<null>>('/chat/my-room/read'),

  getMyUnreadCount: () =>
    axiosInstance.get<ApiResponse<ChatUnreadCountResponse>>('/chat/my-room/unread-count'),

  requestHandoff: async (payload: HandoffRequest) => {
    const response = await axiosInstance.post<ApiResponse<HandoffResponse>>('/chat/my-room/handoff', payload);
    return response;
  },
};
