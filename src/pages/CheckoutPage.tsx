import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { createOrder } from '../api/orderApi';

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const CheckoutPage: React.FC = () => {
  const { items, totalPrice, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    phone: user?.phone || '',
    province: '',
    district: '',
    ward: '',
    address: '',
  });
  const [paymentMethod, setPaymentMethod] = useState<'COD' | 'VNPAY' | 'MOMO'>('COD');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAddressModal, setShowAddressModal] = useState(false);

  const delivery = 0;
  const total = totalPrice + delivery;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone || !form.address) {
      setError('Vui lòng điền đầy đủ thông tin giao hàng.');
      return;
    }
    if (paymentMethod === 'MOMO') {
      setError('Ví MoMo chưa được hỗ trợ. Vui lòng chọn COD hoặc VNPay.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const orderData = {
        fullName: form.fullName,
        phone: form.phone,
        province: form.province,
        district: form.district,
        ward: form.ward,
        address: form.address,
        paymentMethod,
        totalAmount: total,
        items: items.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.price,
        })),
      };
      const res = await createOrder(orderData);
      const order = res.data.data;
      clearCart();
      if (paymentMethod === 'VNPAY' && order.paymentUrl) {
        window.location.href = order.paymentUrl;
      } else {
        navigate('/orders?success=true');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Đặt hàng thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-page">
      <div className="container">
        <h1 className="page-title">Thanh toán</h1>

        {/* Stepper */}
        <div className="checkout-stepper">
          <div className="step completed"><span>✓</span> Giỏ hàng</div>
          <div className="step-line active" />
          <div className="step active"><span>2</span> Thanh toán</div>
          <div className="step-line" />
          <div className="step"><span>3</span> Hoàn tất</div>
        </div>

        <form onSubmit={handleSubmit} className="checkout-layout">
          {/* Address */}
          <div className="checkout-left">
            <div className="checkout-card">
              <div className="checkout-card-header">
                <h3>Thông tin giao hàng</h3>
                <button type="button" className="link-btn" onClick={() => setShowAddressModal(!showAddressModal)}>
                  Thay đổi địa chỉ
                </button>
              </div>

              {showAddressModal && (
                <div className="address-modal-inline">
                  <h4>Thêm địa chỉ mới</h4>
                  <input
                    placeholder="Tỉnh / Thành phố"
                    value={form.province}
                    onChange={e => setForm(p => ({ ...p, province: e.target.value }))}
                  />
                  <input
                    placeholder="Quận / Huyện"
                    value={form.district}
                    onChange={e => setForm(p => ({ ...p, district: e.target.value }))}
                  />
                  <input
                    placeholder="Phường / Xã"
                    value={form.ward}
                    onChange={e => setForm(p => ({ ...p, ward: e.target.value }))}
                  />
                  <button type="button" className="btn-primary" onClick={() => setShowAddressModal(false)}>
                    Đồng ý
                  </button>
                </div>
              )}

              <div className="address-form">
                <input
                  placeholder="Họ và tên"
                  value={form.fullName}
                  onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))}
                  required
                />
                <input
                  placeholder="Số điện thoại"
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                  required
                />
                <input
                  placeholder="Địa chỉ cụ thể (số nhà, tên đường)"
                  value={form.address}
                  onChange={e => setForm(p => ({ ...p, address: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="checkout-card">
              <h3>Phương thức thanh toán</h3>
              <div className="payment-options">
                {[
                  { value: 'COD', label: 'Thanh toán khi nhận hàng (COD)' },
                  { value: 'VNPAY', label: 'Thanh toán qua VNPay' },
                  { value: 'MOMO', label: 'Ví MoMo' },
                ].map(opt => (
                  <label key={opt.value} className={`payment-option ${paymentMethod === opt.value ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={paymentMethod === opt.value as any}
                      onChange={() => setPaymentMethod(opt.value as any)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="checkout-right">
            <div className="checkout-card order-summary">
              <h3>Thông tin đặt hàng</h3>
              {items.map(item => (
                <div key={item.productId} className="order-item">
                  <span className="order-item-name">{item.productName} x{item.quantity}</span>
                  <span>{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
              <div className="summary-divider" />
              <div className="summary-row">
                <span>Tổng tiền hàng</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="summary-row">
                <span>Phí vận chuyển</span>
                <span className="green">Miễn phí</span>
              </div>
              {error && <p className="form-error">{error}</p>}
              <div className="summary-row total">
                <span>Thành tiền</span>
                <strong className="total-price">{formatPrice(total)}</strong>
              </div>
              <p className="payment-note">
                Chọn hình thức thanh toán:{' '}
                <strong>
                  {paymentMethod === 'COD'
                    ? 'Thanh toán khi nhận hàng (GiaoHàngNhanh)'
                    : paymentMethod}
                </strong>
              </p>
              <button type="submit" className="btn-primary full checkout-btn" disabled={loading}>
                {loading ? 'Đang xử lý...' : 'THANH TOÁN NGAY'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CheckoutPage;
