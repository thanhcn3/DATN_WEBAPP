import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader, Package, X } from 'lucide-react';
import { AccountSidebar } from './AccountPage';
import type { Order } from '../types';
import { getMyOrders, getOrderById } from '../api/orderApi';

const STATUS_LABELS: Record<string, string> = {
  ALL: 'Tất cả',
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã huỷ',
};

const STATUS_CSS: Record<string, string> = {
  PENDING:   'pending',
  CONFIRMED: 'confirmed',
  SHIPPING:  'shipping',
  DELIVERED: 'delivered',
  CANCELLED: 'cancelled',
};

const STATUS_ALIASES: Record<string, string> = {
  PENDING: 'PENDING',
  WAITING: 'PENDING',
  PROCESSING: 'PENDING',

  CONFIRMED: 'CONFIRMED',
  APPROVED: 'CONFIRMED',

  SHIPPING: 'SHIPPING',
  SHIPPED: 'SHIPPING',
  IN_TRANSIT: 'SHIPPING',

  DELIVERED: 'DELIVERED',
  COMPLETED: 'DELIVERED',
  RECEIVED: 'DELIVERED',

  CANCELLED: 'CANCELLED',
  CANCELED: 'CANCELLED',
  CANCEL: 'CANCELLED',
  REJECTED: 'CANCELLED',
  FAILED: 'CANCELLED',
};

const normalizeOrderStatus = (status?: string) => {
  const key = (status || '').trim().toUpperCase();
  return STATUS_ALIASES[key] || key || 'PENDING';
};

/** Tính badge trạng thái thanh toán dựa vào paymentMethod + paymentStatus */
function getPaymentBadge(paymentMethod?: string, paymentStatus?: string): { label: string; cls: string } | null {
  if (paymentMethod === 'COD') {
    if (paymentStatus === 'PENDING') return { label: 'Thu khi giao hàng', cls: 'pay-cod' };
    return null;
  }
  // VNPAY
  switch (paymentStatus) {
    case 'WAITING': return { label: 'Chờ thanh toán VNPay', cls: 'pay-waiting' };
    case 'PAID':    return { label: 'Đã thanh toán', cls: 'pay-paid' };
    case 'FAILED':  return { label: 'Thanh toán thất bại', cls: 'pay-failed' };
    default:        return null;
  }
}

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const formatDateTime = (value?: string) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('vi-VN');
};

const OrdersPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const isSuccess = searchParams.get('success') === 'true';
  const [activeStatus, setActiveStatus] = useState('ALL');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBanner, setShowBanner] = useState(isSuccess);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  useEffect(() => {
    getMyOrders()
      .then(res => setOrders(res.data.data || []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (showBanner) {
      const t = setTimeout(() => setShowBanner(false), 5000);
      return () => clearTimeout(t);
    }
  }, [showBanner]);

  const filtered = activeStatus === 'ALL'
    ? orders
    : orders.filter(o => normalizeOrderStatus(o.status) === activeStatus);

  // Đếm số đơn theo trạng thái
  const countByStatus = (status: string) =>
    status === 'ALL' ? orders.length : orders.filter(o => normalizeOrderStatus(o.status) === status).length;

  const openOrderDetail = async (order: Order) => {
    setSelectedOrder(order);
    setDetailLoading(true);

    try {
      const res = await getOrderById(order.orderId);
      setSelectedOrder(res.data.data || order);
    } catch {
      setSelectedOrder(order);
    } finally {
      setDetailLoading(false);
    }
  };

  const closeOrderDetail = () => {
    setSelectedOrder(null);
    setDetailLoading(false);
  };

  return (
    <div className="account-page">
      <div className="container">
        {showBanner && (
          <div className="order-success-banner">
            <CheckCircle size={24} color="#16a34a" />
            <p>Đặt hàng thành công! Cảm ơn bạn đã mua hàng tại Lap Store.</p>
          </div>
        )}

        <div className="account-layout">
          <AccountSidebar />
          <div className="account-content">
            <h2 className="account-section-title">Quản lý đơn hàng</h2>

            <div className="order-status-tabs">
              {Object.entries(STATUS_LABELS).map(([key, label]) => {
                const count = countByStatus(key);
                return (
                  <button
                    key={key}
                    className={`order-tab ${activeStatus === key ? 'active' : ''}`}
                    onClick={() => setActiveStatus(key)}
                  >
                    {label}
                    {count > 0 && <span className="order-tab-badge">{count}</span>}
                  </button>
                );
              })}
            </div>

            {loading ? (
              <div className="orders-empty">
                <Loader size={32} className="spin" />
                <p>Đang tải đơn hàng...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="orders-empty">
                <Package size={48} color="#d1d5db" />
                <p>Không có đơn hàng nào.</p>
              </div>
            ) : (
              <div className="orders-list">
                {filtered.map(order => {
                  const normalizedStatus = normalizeOrderStatus(order.status);

                  return (
                    <div
                      key={order.orderId}
                      className="order-card clickable"
                      role="button"
                      tabIndex={0}
                      onClick={() => openOrderDetail(order)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openOrderDetail(order);
                        }
                      }}
                    >
                      <div className="order-card-header">
                        <div className="order-card-header-left">
                          <span className="order-id">#{order.orderId?.substring(0, 8).toUpperCase()}</span>
                          <span className="order-date-inline">{order.createdAt}</span>
                        </div>
                        <div className="order-card-header-right">
                          {/* {payBadge && (
                            <span className={`order-pay-status ${payBadge.cls}`}>{payBadge.label}</span>
                          )} */}
                          <span className={`order-status ${STATUS_CSS[normalizedStatus] || ''}`}>
                            {STATUS_LABELS[normalizedStatus] || normalizedStatus}
                          </span>
                        </div>
                      </div>

                      {order.items?.map((item, idx) => (
                        <div key={item.id ?? idx} className="order-item-row">
                          {item.imageUrl
                            ? <img src={item.imageUrl} alt={item.productName} className="order-item-img" />
                            : <div className="order-item-img-placeholder" />
                          }
                          <div className="order-item-detail">
                            <p>{item.productName}</p>
                            <span>x{item.quantity}</span>
                          </div>
                          <span className="order-item-price">{formatPrice(item.price * item.quantity)}</span>
                        </div>
                      ))}

                      <div className="order-card-footer">
                        <span className="order-payment-method">
                          {order.paymentMethod === 'VNPAY' ? 'VNPay' : 'COD'}
                        </span>
                        <span>Thành tiền: <strong className="order-total-price">{formatPrice(order.totalAmount)}</strong></span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {selectedOrder && (
          <div className="order-detail-overlay" onClick={closeOrderDetail}>
            <div className="order-detail-modal" onClick={(e) => e.stopPropagation()}>
              <div className="order-detail-header">
                <h3>Chi tiết đơn hàng</h3>
                <button className="order-detail-close" onClick={closeOrderDetail}>
                  <X size={18} />
                </button>
              </div>

              {detailLoading ? (
                <div className="orders-empty order-detail-loading">
                  <Loader size={28} className="spin" />
                  <p>Đang tải chi tiết đơn hàng...</p>
                </div>
              ) : (
                <>
                  <div className="order-detail-summary">
                    <div className="order-detail-row">
                      <span>Mã đơn hàng</span>
                      <strong>#{selectedOrder.orderId?.substring(0, 8).toUpperCase()}</strong>
                    </div>
                    <div className="order-detail-row">
                      <span>Ngày đặt</span>
                      <strong>{formatDateTime(selectedOrder.createdAt)}</strong>
                    </div>
                    <div className="order-detail-row">
                      <span>Trạng thái</span>
                      <span className={`order-status ${STATUS_CSS[normalizeOrderStatus(selectedOrder.status)] || ''}`}>
                        {STATUS_LABELS[normalizeOrderStatus(selectedOrder.status)] || selectedOrder.status}
                      </span>
                    </div>
                    <div className="order-detail-row">
                      <span>Thanh toán</span>
                      <strong>
                        {selectedOrder.paymentMethod === 'VNPAY' ? 'VNPay' : 'COD'}
                        {getPaymentBadge(selectedOrder.paymentMethod, selectedOrder.paymentStatus)
                          ? ` - ${getPaymentBadge(selectedOrder.paymentMethod, selectedOrder.paymentStatus)?.label}`
                          : ''}
                      </strong>
                    </div>
                    <div className="order-detail-row">
                      <span>Người nhận</span>
                      <strong>{selectedOrder.shippingName || '-'}</strong>
                    </div>
                    <div className="order-detail-row">
                      <span>Số điện thoại</span>
                      <strong>{selectedOrder.shippingPhone || '-'}</strong>
                    </div>
                    <div className="order-detail-row order-detail-row-address">
                      <span>Địa chỉ</span>
                      <strong>{selectedOrder.shippingAddress || '-'}</strong>
                    </div>
                  </div>

                  <div className="order-detail-items">
                    {selectedOrder.items?.map((item, idx) => (
                      <div key={item.id ?? idx} className="order-item-row">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.productName} className="order-item-img" />
                          : <div className="order-item-img-placeholder" />
                        }
                        <div className="order-item-detail">
                          <p>{item.productName}</p>
                          <span>x{item.quantity}</span>
                        </div>
                        <span className="order-item-price">{formatPrice(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="order-detail-total">
                    <span>Tổng thanh toán</span>
                    <strong>{formatPrice(selectedOrder.totalAmount)}</strong>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
