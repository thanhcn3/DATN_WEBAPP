import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProductsByCategory, filterByCategoryAndPrice } from '../api/productApi';
import { getRootCategories } from '../api/categoryApi';
import type { Product, Category } from '../types';
import ProductCard from '../components/common/ProductCard';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/Loading';

const PRICE_RANGES = [
  { label: 'Tất cả', min: 0, max: 999999999 },
  { label: 'Dưới 10 triệu', min: 0, max: 10000000 },
  { label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 - 30 triệu', min: 20000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: 999999999 },
];

const CategoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const numId = id ? Number(id) : NaN;
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [priceRange, setPriceRange] = useState(PRICE_RANGES[0]);

  // Reset page when category or price filter changes
  useEffect(() => {
    setPage(0);
  }, [id, priceRange]);

  // Fetch category info
  useEffect(() => {
    if (!id || isNaN(numId)) return;
    getRootCategories().then(res => {
      const findCat = (cats: Category[]): Category | undefined => {
        for (const c of cats) {
          if (c.categoryId === numId) return c;
          if (c.subcategories) { const f = findCat(c.subcategories); if (f) return f; }
        }
      };
      setCategory(findCat(res.data.data ?? []) || null);
    });
  }, [id]);

  // Fetch products whenever category, page or priceRange changes
  useEffect(() => {
    if (!id || isNaN(numId)) return;
    setLoading(true);
    const isFiltered = priceRange.label !== 'Tất cả';
    const fetchFn = isFiltered
      ? filterByCategoryAndPrice({ categoryId: numId, minPrice: priceRange.min, maxPrice: priceRange.max, page, pageSize: 20 })
      : getProductsByCategory(numId, { page, pageSize: 20 });
    fetchFn
      .then(res => {
        setProducts(res.data.data?.content || []);
        setTotalPages(res.data.data?.totalPages || 0);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [id, page, priceRange]);

  return (
    <div className="category-page">
      <div className="container">
        <div className="breadcrumb">
          <Link to="/">Trang chủ</Link>
          <span>/</span>
          <span>{category?.name || 'Danh mục'}</span>
        </div>
        <h1 className="page-title">{category?.name || 'Sản phẩm'}</h1>

        <div className="search-layout">
          <aside className="filter-sidebar">
            <div className="filter-section">
              <h3>Mức giá</h3>
              <div className="filter-options">
                {PRICE_RANGES.map(r => (
                  <label key={r.label} className={`filter-chip ${priceRange.label === r.label ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="price"
                      checked={priceRange.label === r.label}
                      onChange={() => setPriceRange(r)}
                    />
                    {r.label}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          <div className="search-results">
            {loading ? (
              <ProductGridSkeleton count={20} />
            ) : products.length === 0 ? (
              <p className="empty-text">Không có sản phẩm nào trong danh mục này.</p>
            ) : (
              <>
                <div className="product-grid">
                  {products.map(p => <ProductCard key={p.productId} product={p} />)}
                </div>
                <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryPage;
