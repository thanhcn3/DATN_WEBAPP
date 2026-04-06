import React from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Star } from 'lucide-react';
import type { Product } from '../../types';
import { useCart } from '../../context/CartContext';

interface ProductCardProps {
  product: Product;
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat('vi-VN').format(price) + 'đ';

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { addItem } = useCart();

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem({
      productId: product.productId,
      productName: product.name,
      price: product.price,
      quantity: 1,
      imageUrl: product.imageUrl || product.imageUrls?.[0],
      brand: product.brand,
    });
  };

  const discountPct = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : product.discount;

  return (
    <Link to={`/product/${product.productId}`} className="product-card">
      <div className="product-card-image">
        {(product.imageUrl || product.imageUrls?.[0]) ? (
          <img src={product.imageUrl || product.imageUrls![0]} alt={product.name} loading="lazy" />
        ) : (
          <div className="product-card-placeholder">
            <span>No Image</span>
          </div>
        )}
        {discountPct && discountPct > 0 && (
          <span className="discount-badge">-{discountPct}%</span>
        )}
      </div>
      <div className="product-card-info">
        <p className="product-card-brand">{product.brand}</p>
        <h3 className="product-card-name">{product.name}</h3>
        {product.rating && (
          <div className="product-card-rating">
            <Star size={12} fill="#f59e0b" stroke="#f59e0b" />
            <span>{product.rating.toFixed(1)}</span>
            {product.reviewCount && <span>({product.reviewCount})</span>}
          </div>
        )}
        <div className="product-card-pricing">
          <span className="product-card-price">{formatPrice(product.price)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <span className="product-card-original">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <button className="btn-add-cart" onClick={handleAddToCart}>
          <ShoppingCart size={14} />
          Thêm vào giỏ
        </button>
      </div>
    </Link>
  );
};

export default ProductCard;
