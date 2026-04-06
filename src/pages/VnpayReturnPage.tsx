import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, XCircle, Loader } from 'lucide-react';
import { verifyVnpayReturn } from '../api/orderApi';
import type { Order } from '../types';

const formatPrice = (p: number) =>
  new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const VnpayReturnPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [isMobileReturn, setIsMobileReturn] = useState(false);

  const appDeepLink = `fpolydatnmobile://vnpay-return?${searchParams.toString()}`;

  useEffect(() => {
    const returnTarget = searchParams.get('return_target');
    const fromMobile = returnTarget === 'mobile';
    setIsMobileReturn(fromMobile);

    if (!fromMobile) return;

    const timer = setTimeout(() => {
      window.location.href = appDeepLink;
    }, 300);

    return () => clearTimeout(timer);
  }, [appDeepLink, searchParams]);

  useEffect(() => {
    // Chuyển tất cả query params thành object để gửi lên BE xác minh
    const params: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      params[key] = value;
    });

    // Kiểm tra nhanh responseCode từ VNPay
    const responseCode = params['vnp_ResponseCode'];
    if (!responseCode) {
      setError('Không nhận được phản hồi từ VNPay.');
      setLoading(false);
      return;
    }

    verifyVnpayReturn(params)
      .then(res => {
        setOrder(res.data.data);
      })
      .catch(err => {
        setError(err?.response?.data?.message || 'Xác minh thanh toán thất bại.');
      })
      .finally(() => setLoading(false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) {
    return (
      <div className="vnpay-return-page">
        <div className="vnpay-return-card">
          <Loader size={48} className="spin" />
          <p>Đang xác minh thanh toán...</p>
        </div>
      </div>
    );
  }

  const isSuccess = order?.status === 'CONFIRMED' || order?.paymentStatus === 'PAID';

  return (
    <div className="vnpay-return-page">
      <div className={`vnpay-return-card ${isSuccess ? 'success' : 'failed'}`}>
        {isSuccess ? (
          <>
            <CheckCircle size={64} color="#16a34a" />
            <h2>Thanh toán thành công!</h2>
            <p>Cảm ơn bạn đã đặt hàng tại Lap Store.</p>
            {order && (
              <div className="vnpay-order-info">
                <div className="info-row">
                  <span>Mã đơn hàng</span>
                  <strong>#{order.orderId?.substring(0, 8).toUpperCase()}</strong>
                </div>
                <div className="info-row">
                  <span>Số tiền</span>
                  <strong>{formatPrice(order.totalAmount)}</strong>
                </div>
                <div className="info-row">
                  <span>Phương thức</span>
                  <strong>{order.paymentMethod}</strong>
                </div>
                <div className="info-row">
                  <span>Trạng thái đơn</span>
                  <strong className="status-confirmed">Đã xác nhận</strong>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <XCircle size={64} color="#dc2626" />
            <h2>Thanh toán thất bại</h2>
            <p>{error || 'Giao dịch không thành công hoặc đã bị hủy.'}</p>
          </>
        )}

        <div className="vnpay-return-actions">
          {isMobileReturn && (
            <a href={appDeepLink} className="btn-primary">
              Mở lại ứng dụng
            </a>
          )}
          <Link to="/orders" className="btn-primary">
            Xem đơn hàng của tôi
          </Link>
          <Link to="/" className="btn-secondary">
            Tiếp tục mua sắm
          </Link>
        </div>
      </div>
    </div>
  );
};

export default VnpayReturnPage;
