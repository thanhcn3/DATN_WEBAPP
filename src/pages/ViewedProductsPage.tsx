import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag } from 'lucide-react';
import { AccountSidebar } from './AccountPage';
import type { Product } from '../types';
import { getProductById } from '../api/productApi';
import ProductCard from '../components/common/ProductCard';

const ViewedProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const ids: string[] = JSON.parse(localStorage.getItem('viewed_products') || '[]');
    Promise.all(ids.slice(0, 12).map(id => getProductById(id).then(r => r.data.data).catch(() => null)))
      .then(results => setProducts(results.filter(Boolean) as Product[]));
  }, []);

  const clearViewed = () => {
    localStorage.removeItem('viewed_products');
    setProducts([]);
  };

  return (
    <div className="account-page">
      <div className="container">
        <div className="account-layout">
          <AccountSidebar />
          <div className="account-content">
            <div className="account-section-header">
              <h2 className="account-section-title">SẢN PHẨM ĐÃ XEM</h2>
              {products.length > 0 && (
                <button className="btn-outline-sm" onClick={clearViewed}>
                  <Trash2 size={14} /> Xóa tất cả
                </button>
              )}
            </div>

            {products.length === 0 ? (
              <div className="viewed-empty">
                <ShoppingBag size={48} />
                <p>Bạn chưa xem sản phẩm nào.</p>
                <Link to="/" className="btn-primary">Khám phá ngay</Link>
              </div>
            ) : (
              <div className="product-grid">
                {products.map(p => <ProductCard key={p.productId} product={p} />)}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewedProductsPage;
