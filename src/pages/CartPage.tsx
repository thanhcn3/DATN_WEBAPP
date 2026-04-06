import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const CartPage: React.FC = () => {
  const { items, removeItem, updateQuantity, totalPrice, totalItems } = useCart();
  const { isAuthenticated, openModal } = useAuth();
  const navigate = useNavigate();

  const handleCheckout = () => {
    if (!isAuthenticated) { openModal('login'); return; }
    navigate('/checkout');
  };

  if (items.length === 0) {
    return (
      <div className="cart-page">
        <div className="container">
          <h1 className="page-title">Giỏ hàng</h1>
          <div className="cart-empty">
            <ShoppingBag size={64} />
            <p>Giỏ hàng của bạn đang trống</p>
            <Link to="/" className="btn-primary">Tiếp tục mua sắm</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="container">
        <h1 className="page-title">Giỏ hàng ({totalItems} sản phẩm)</h1>

        {/* Stepper */}
        <div className="checkout-stepper">
          <div className="step active"><span>1</span> Giỏ hàng</div>
          <div className="step-line" />
          <div className="step"><span>2</span> Thanh toán</div>
          <div className="step-line" />
          <div className="step"><span>3</span> Hoàn tất</div>
        </div>

        <div className="cart-layout">
          <div className="cart-items">
            <table className="cart-table">
              <thead>
                <tr>
                  <th>Sản phẩm</th>
                  <th>Chính sách</th>
                  <th>Tổng giảm giá bộ</th>
                  <th>Thành tiền tạm tính</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => (
                  <tr key={item.productId} className="cart-row">
                    <td className="cart-product-cell">
                      <Link to={`/product/${item.productId}`} className="cart-product-thumb">
                        {item.imageUrl
                          ? <img src={item.imageUrl} alt={item.productName} />
                          : <div className="cart-img-placeholder" />
                        }
                      </Link>
                      <div className="cart-product-details">
                        <Link to={`/product/${item.productId}`}>{item.productName}</Link>
                        {item.brand && <span className="cart-brand">{item.brand}</span>}
                        <div className="quantity-ctrl">
                          <button onClick={() => updateQuantity(item.productId, item.quantity - 1)}>
                            <Minus size={12} />
                          </button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.productId, item.quantity + 1)}>
                            <Plus size={12} />
                          </button>
                        </div>
                        <button className="remove-btn" onClick={() => removeItem(item.productId)}>
                          <Trash2 size={14} /> Xóa
                        </button>
                      </div>
                    </td>
                    <td>Chính hãng 24 tháng</td>
                    <td>—</td>
                    <td className="cart-price">
                      {formatPrice(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="cart-summary">
            <h3>Thông tin đơn hàng</h3>
            <div className="summary-row">
              <span>Tạm tính</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <div className="summary-row">
              <span>Phí vận chuyển</span>
              <span className="green">Miễn phí</span>
            </div>
            <div className="summary-row total">
              <span>Tổng cộng</span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>
            <button className="btn-primary full checkout-btn" onClick={handleCheckout}>
              THANH TOÁN NGAY
            </button>
            <Link to="/" className="continue-shopping">← Tiếp tục mua sắm</Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
