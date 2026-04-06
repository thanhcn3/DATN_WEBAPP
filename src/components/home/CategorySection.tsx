import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import type { Product } from '../../types';
import { getProductsByCategory } from '../../api/productApi';
import ProductCard from '../common/ProductCard';
import { ProductGridSkeleton } from '../common/Loading';

interface CategorySectionProps {
  categoryId: number;
  title: string;
  tabs?: { label: string; id: number }[];
}

const CategorySection: React.FC<CategorySectionProps> = ({ categoryId, title, tabs }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [activeTab, setActiveTab] = useState(categoryId);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeTab || isNaN(activeTab)) return;
    setLoading(true);
    getProductsByCategory(activeTab, { page: 0, pageSize: 8 })
      .then(res => setProducts(res.data.data?.content || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [activeTab]);

  return (
    <section className="category-section">
      <div className="category-section-header">
        <h2 className="section-title">{title}</h2>
        <div className="section-tabs">
          {tabs?.map(tab => (
            <button
              key={tab.id}
              className={`section-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <Link to={`/category/${activeTab}`} className="view-all-link">Xem tất cả →</Link>
      </div>

      {loading ? (
        <ProductGridSkeleton count={8} />
      ) : products.length === 0 ? (
        <p className="empty-text">Không có sản phẩm trong danh mục này.</p>
      ) : (
        <div className="product-grid">
          {products.map(p => <ProductCard key={p.productId} product={p} />)}
        </div>
      )}
    </section>
  );
};

export default CategorySection;
