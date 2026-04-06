import axiosInstance from './axiosConfig';
import type { ApiResponse, Review, ReviewSummary, CreateReviewRequest, PaginationResponse } from '../types';

export const getReviewsByProduct = (
  productId: string,
  page = 0,
  pageSize = 10
) =>
  axiosInstance.get<ApiResponse<PaginationResponse<Review>>>(
    `/public/review/product/${productId}`,
    { params: { page, pageSize } }
  );

export const getReviewSummary = (productId: string) =>
  axiosInstance.get<ApiResponse<ReviewSummary>>(
    `/public/review/product/${productId}/summary`
  );

export const createReview = (productId: string, data: CreateReviewRequest) =>
  axiosInstance.post<ApiResponse<Review>>(
    `/review/product/${productId}`,
    data
  );

export const deleteMyReview = (reviewId: string) =>
  axiosInstance.delete<ApiResponse<void>>(`/review/${reviewId}`);
