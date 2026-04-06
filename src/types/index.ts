export interface Product {
  productId: string;
  name: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  brand: string;
  sku?: string;
  categoryId: number;
  categoryName?: string;
  description?: string;
  descriptionDetail?: Record<string, string>;
  imageUrl?: string;
  imageUrls?: string[];
  images?: string[];
  specifications?: Record<string, string>;
  stock?: number;
  status?: string;
  rating?: number;
  reviewCount?: number;
  createdAt?: string;
}

export interface Category {
  categoryId: number;
  name: string;
  parentId?: number | null;
  subcategories?: Category[];
  imageUrl?: string;
}

export interface ApiResponse<T> {
  code: number;
  message?: string;
  data: T;
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
  confirmPassword: string;
  email: string;
  fullName: string;
  phone: string;
}

export interface LoginData {
  accessToken: string;
  refreshToken?: string;
  tokenType?: string;
  expiresIn?: number;
  userId: string;
  username: string;
}

export interface AuthResponse {
  code: number;
  message?: string;
  data: LoginData;
}

export interface UserInfo {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  roles?: string[];
}

export interface CartItem {
  id?: number;       // BE cart_item id (dùng để update/delete qua API)
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  brand?: string;
}

export interface Address {
  id?: string;
  fullName: string;
  phone: string;
  province: string;
  district: string;
  ward: string;
  address: string;
  isDefault?: boolean;
}

export interface OrderItemData {
  id?: number;
  productId: string;
  productName?: string;
  imageUrl?: string;
  quantity: number;
  price: number;
}

export interface Order {
  orderId: string;
  status: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalAmount: number;
  shippingName?: string;
  shippingPhone?: string;
  shippingAddress?: string;
  createdAt: string;
  items: OrderItemData[];
  paymentUrl?: string;
}

export interface CreateOrderRequest {
  fullName: string;
  phone: string;
  province?: string;
  district?: string;
  ward?: string;
  address: string;
  paymentMethod: string;
  totalAmount: number;
  items: { productId: string; quantity: number; price: number }[];
}

export type AuthModalType = 'login' | 'register' | 'forgotPassword' | null;

export interface Review {
  id: string;
  productId: string;
  userId: string;
  userFullName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ReviewSummary {
  averageRating: number;
  totalReviews: number;
}

export interface CreateReviewRequest {
  rating: number;
  comment: string;
}

export interface PaginationResponse<T> {
  page: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  content: T[];
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface ChatRoom {
  id: string;
  userId: string;
  userUsername?: string;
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

export interface ChatMessage {
  id: string;
  roomId: string;
  senderId: string;
  senderRole: 'USER' | 'ADMIN';
  messageType: 'USER' | 'ADMIN' | 'BOT' | 'SYSTEM';
  senderName: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface SendChatMessageRequest {
  content: string;
}

export interface ChatUnreadCountResponse {
  unreadCount: number;
}

export interface HandoffRequest {
  reason?: string;
}

export interface HandoffResponse {
  roomId: string;
  handoffRequested: boolean;
  handoffAt: string;
}
