import { useEffect, useState, useCallback } from 'react';
import { Star, Send, Trash2, User } from 'lucide-react';
import { getReviewsByProduct, getReviewSummary, createReview, deleteMyReview } from '../../api/reviewApi';
import type { Review, ReviewSummary, PaginationResponse } from '../../types';
import { useAuth } from '../../context/AuthContext';
import './ProductReviews.css';

interface Props {
  productId: string;
}

function StarRating({
  value,
  size = 18,
}: {
  value: number;
  size?: number;
}) {
  return (
    <div className="star-row">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          fill={s <= value ? '#f59e0b' : 'none'}
          stroke="#f59e0b"
        />
      ))}
    </div>
  );
}

function ProductReviews({ productId }: Props) {
  const { isAuthenticated, user, openModal } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [summary, setSummary] = useState<ReviewSummary | null>(null);
  const [pagination, setPagination] = useState<Omit<PaginationResponse<Review>, 'content'> | null>(null);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Form state
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const loadReviews = useCallback(async (p = 0) => {
    setLoading(true);
    try {
      const [reviewsRes, summaryRes] = await Promise.all([
        getReviewsByProduct(productId, p, 5),
        getReviewSummary(productId),
      ]);
      const data = reviewsRes.data.data;
      setReviews(data.content);
      const { content: _, ...rest } = data;
      setPagination(rest);
      setSummary(summaryRes.data.data);
      setPage(p);
    } catch {
      // silently fail
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => { loadReviews(0); }, [loadReviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) { openModal('login'); return; }
    if (!comment.trim()) { setFormError('Vui lòng nhập nội dung đánh giá'); return; }
    setFormError('');
    setSubmitting(true);
    try {
      await createReview(productId, { rating, comment: comment.trim() });
      setComment('');
      setRating(5);
      setSubmitSuccess(true);
      setTimeout(() => setSubmitSuccess(false), 3000);
      loadReviews(0);
    } catch (err: any) {
      const msg = err?.response?.data?.message || 'Có lỗi xảy ra, vui lòng thử lại';
      setFormError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: string) => {
    if (!window.confirm('Bạn có chắc muốn xóa đánh giá này?')) return;
    setDeletingId(reviewId);
    try {
      await deleteMyReview(reviewId);
      loadReviews(page);
    } catch {
      alert('Không thể xóa đánh giá');
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  return (
    <div className="product-reviews">
      {/* Summary */}
      {summary && (
        <div className="review-summary">
          <div className="summary-score">
            <span className="score-number">{summary.averageRating.toFixed(1)}</span>
            <span className="score-max">/5</span>
          </div>
          <div className="summary-details">
            <StarRating value={Math.round(summary.averageRating)} size={20} />
            <span className="summary-count">{summary.totalReviews} đánh giá</span>
          </div>
        </div>
      )}

      {/* Write review form */}
      <div className="review-form-section">
        <h3>Viết đánh giá của bạn</h3>
        {!isAuthenticated ? (
          <div className="review-login-prompt">
            <p>Đăng nhập để đánh giá sản phẩm này</p>
            <button className="btn-primary" onClick={() => openModal('login')}>
              Đăng nhập
            </button>
          </div>
        ) : (
          <form className="review-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <label>Đánh giá của bạn:</label>
              <div
                className="star-row interactive"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={28}
                    fill={s <= (hoverRating || rating) ? '#f59e0b' : 'none'}
                    stroke="#f59e0b"
                    style={{ cursor: 'pointer' }}
                    onMouseEnter={() => setHoverRating(s)}
                    onClick={() => setRating(s)}
                  />
                ))}
                <span className="rating-label">
                  {['', 'Rất tệ', 'Tệ', 'Trung bình', 'Tốt', 'Xuất sắc'][hoverRating || rating]}
                </span>
              </div>
            </div>
            <div className="form-row">
              <label htmlFor="review-comment">Nhận xét:</label>
              <textarea
                id="review-comment"
                rows={4}
                placeholder="Chia sẻ trải nghiệm của bạn về sản phẩm này..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                maxLength={1000}
              />
              <span className="char-count">{comment.length}/1000</span>
            </div>
            {formError && <p className="form-error">{formError}</p>}
            {submitSuccess && <p className="form-success">Cảm ơn bạn đã đánh giá!</p>}
            <button type="submit" className="btn-submit-review" disabled={submitting}>
              <Send size={16} />
              {submitting ? 'Đang gửi...' : 'Gửi đánh giá'}
            </button>
          </form>
        )}
      </div>

      {/* Reviews list */}
      <div className="reviews-list-section">
        <h3>Đánh giá ({summary?.totalReviews ?? 0})</h3>
        {loading ? (
          <p className="reviews-loading">Đang tải đánh giá...</p>
        ) : reviews.length === 0 ? (
          <p className="reviews-empty">Chưa có đánh giá nào. Hãy là người đầu tiên đánh giá!</p>
        ) : (
          <>
            <div className="reviews-list">
              {reviews.map((review) => (
                <div key={review.id} className="review-item">
                  <div className="review-header">
                    <div className="reviewer-info">
                      <div className="reviewer-avatar">
                        <User size={18} />
                      </div>
                      <div>
                        <span className="reviewer-name">{review.userFullName}</span>
                        <span className="review-date">{formatDate(review.createdAt)}</span>
                      </div>
                    </div>
                    <div className="review-right">
                      <StarRating value={review.rating} size={14} />
                      {user?.id === review.userId && (
                        <button
                          className="btn-delete-review"
                          onClick={() => handleDelete(review.id)}
                          disabled={deletingId === review.id}
                          title="Xóa đánh giá"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="review-comment">{review.comment}</p>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.totalPages > 1 && (
              <div className="reviews-pagination">
                <button
                  disabled={!pagination.hasPrevious}
                  onClick={() => loadReviews(page - 1)}
                >
                  ← Trước
                </button>
                <span>Trang {page + 1} / {pagination.totalPages}</span>
                <button
                  disabled={!pagination.hasNext}
                  onClick={() => loadReviews(page + 1)}
                >
                  Tiếp →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default ProductReviews;
