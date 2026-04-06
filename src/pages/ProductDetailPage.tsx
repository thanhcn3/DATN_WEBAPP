import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, Zap, Check, ChevronRight, Star } from 'lucide-react';
import { getProductById, getAllProducts } from '../api/productApi';
import type { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/common/ProductCard';
import Loading from '../components/common/Loading';
import ProductReviews from '../components/common/ProductReviews';

const formatPrice = (p: number) => new Intl.NumberFormat('vi-VN').format(p) + 'đ';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addItem } = useCart();
  const { isAuthenticated, openModal } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState<'desc' | 'spec' | 'review'>('desc');
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProductById(id)
      .then(res => {
        const p = res.data.data;
        setProduct(p);
        // Track viewed products
        if (p?.productId) {
          const viewed: string[] = JSON.parse(localStorage.getItem('viewed_products') || '[]');
          const updated = [p.productId, ...viewed.filter(v => v !== p.productId)].slice(0, 20);
          localStorage.setItem('viewed_products', JSON.stringify(updated));
        }
        return getAllProducts({ page: 0, pageSize: 5, sortBy: 'createdAt', sortDirection: 'DESC' });
      })
      .then(res => setRelated(res.data.data?.content || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem({
      productId: product.productId,
      productName: product.name,
      price: product.price,
      quantity,
      imageUrl: product.imageUrl || product.imageUrls?.[0],
      brand: product.brand,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (!isAuthenticated) { openModal('login'); return; }
    handleAddToCart();
    navigate('/cart');
  };

  if (loading) return <Loading text="Đang tải sản phẩm..." />;
  if (!product) return (
    <div className="container not-found">
      <p>Không tìm thấy sản phẩm.</p>
      <Link to="/" className="btn-primary">Về trang chủ</Link>
    </div>
  );

  const images = product.images?.length
    ? product.images
    : product.imageUrls?.length
      ? product.imageUrls
      : [product.imageUrl || ''];
  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

  return (
    <div className="product-detail-page">
      <div className="container">
        {/* Breadcrumb */}
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <ChevronRight size={14} />
          {product.categoryName && (
            <>
              <Link to={`/category/${product.categoryId}`}>{product.categoryName}</Link>
              <ChevronRight size={14} />
            </>
          )}
          <span>{product.name}</span>
        </div>

        {/* Main product info */}
        <div className="product-detail-grid">
          {/* Images */}
          <div className="product-images">
            <div className="product-main-image">
              {images[activeImg] ? (
                <img src={images[activeImg]} alt={product.name} />
              ) : (
                <div className="image-placeholder">Ảnh sản phẩm</div>
              )}
              {discount > 0 && <span className="discount-badge large">-{discount}%</span>}
            </div>
            {images.length > 1 && (
              <div className="product-thumbs">
                {images.map((img, i) => (
                  <button
                    key={i}
                    className={`thumb ${activeImg === i ? 'active' : ''}`}
                    onClick={() => setActiveImg(i)}
                  >
                    <img src={img} alt={`Ảnh ${i + 1}`} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="product-info">
            <p className="product-brand-tag">{product.brand}</p>
            <h1 className="product-name">{product.name}</h1>

            {product.rating && (
              <div className="product-rating">
                {[1, 2, 3, 4, 5].map(s => (
                  <Star
                    key={s} size={16}
                    fill={s <= Math.round(product.rating!) ? '#f59e0b' : 'none'}
                    stroke="#f59e0b"
                  />
                ))}
                <span>{product.rating.toFixed(1)}</span>
                {product.reviewCount && <span>({product.reviewCount} đánh giá)</span>}
              </div>
            )}

            <div className="product-pricing-detail">
              <span className="price-main">{formatPrice(product.price)}</span>
              {product.originalPrice && product.originalPrice > product.price && (
                <span className="price-original">{formatPrice(product.originalPrice)}</span>
              )}
              {discount > 0 && <span className="price-badge">-{discount}%</span>}
            </div>

            {/* Policies */}
            <div className="product-policies">
              {[
                'Hàng chính hãng 100%',
                'Bảo hành 24 tháng tại trung tâm',
                'Miễn phí vận chuyển toàn quốc',
                'Đổi trả trong 30 ngày',
              ].map(p => (
                <div key={p} className="policy-item">
                  <Check size={14} color="#16a34a" />
                  <span>{p}</span>
                </div>
              ))}
            </div>

            {/* Quantity */}
            <div className="quantity-row">
              <span>Số lượng:</span>
              <div className="quantity-ctrl">
                <button onClick={() => setQuantity(q => Math.max(1, q - 1))}>−</button>
                <span>{quantity}</span>
                <button onClick={() => setQuantity(q => q + 1)}>+</button>
              </div>
            </div>

            {/* Actions */}
            <div className="product-actions">
              <button className="btn-buy-now" onClick={handleBuyNow}>
                <Zap size={18} /> ĐẶT NGAY
              </button>
              <button
                className={`btn-add-cart-lg ${addedToCart ? 'added' : ''}`}
                onClick={handleAddToCart}
              >
                <ShoppingCart size={18} />
                {addedToCart ? 'Đã thêm!' : 'THÊM VÀO GIỎ'}
              </button>
            </div>

            {/* Delivery info */}
            <div className="delivery-info">
              <p>Đến lấy tại cửa hàng: <strong>Miễn phí</strong></p>
              <p>Giao hàng toàn quốc: <strong>Miễn phí đơn từ 299.000đ</strong></p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="product-tabs">
          <div className="tab-buttons">
            <button className={`tab-btn ${activeTab === 'desc' ? 'active' : ''}`} onClick={() => setActiveTab('desc')}>
              Mô tả
            </button>
            <button className={`tab-btn ${activeTab === 'spec' ? 'active' : ''}`} onClick={() => setActiveTab('spec')}>
              Thông số kỹ thuật
            </button>
            <button className={`tab-btn ${activeTab === 'review' ? 'active' : ''}`} onClick={() => setActiveTab('review')}>
              Đánh giá
            </button>
          </div>
          <div className="tab-content">
            {activeTab === 'desc' && (
              <div className="product-description">
                {product.description || <p>Chưa có mô tả cho sản phẩm này.</p>}
              </div>
            )}
            {activeTab === 'spec' && (
              <table className="spec-table">
                <tbody>
                  {Object.entries(product.descriptionDetail ?? product.specifications ?? {}).length > 0
                    ? Object.entries(product.descriptionDetail ?? product.specifications ?? {}).map(([k, v]) => (
                        <tr key={k}>
                          <td className="spec-key">{k.toUpperCase()}</td>
                          <td>{v}</td>
                        </tr>
                      ))
                    : (
                      <tr><td colSpan={2} style={{ textAlign: 'center', padding: 24, color: '#888' }}>Chưa có thông số kỹ thuật.</td></tr>
                    )
                  }
                </tbody>
              </table>
            )}
            {activeTab === 'review' && (
              <ProductReviews productId={id!} />
            )}
          </div>
        </div>

        {/* Related products */}
        {related.length > 0 && (
          <section className="related-products">
            <h2 className="section-title">Sản phẩm tương tự</h2>
            <div className="product-grid">
              {related.filter(r => r.productId !== product.productId).slice(0, 4).map(p => (
                <ProductCard key={p.productId} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
};

export default ProductDetailPage;
