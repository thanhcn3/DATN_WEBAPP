import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import {
  searchProducts,
  filterByBrand,
  filterByPrice,
  getAllProducts,
} from '../api/productApi';
import type { Product } from '../types';
import ProductCard from '../components/common/ProductCard';
import Pagination from '../components/common/Pagination';
import { ProductGridSkeleton } from '../components/common/Loading';

const BRANDS = ['Asus', 'Dell', 'HP', 'Lenovo', 'MSI', 'Acer', 'Apple', 'Samsung'];
const PRICE_RANGES = [
  { label: 'Dưới 10 triệu', min: 0, max: 10000000 },
  { label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 - 30 triệu', min: 20000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: 999999999 },
];
const SORT_OPTIONS = [
  { label: 'Mới nhất', sortBy: 'createdAt', dir: 'DESC' },
  { label: 'Giá tăng', sortBy: 'price', dir: 'ASC' },
  { label: 'Giá giảm', sortBy: 'price', dir: 'DESC' },
  { label: 'Tên A-Z', sortBy: 'name', dir: 'ASC' },
];

const SearchPage: React.FC = () => {
  const [params] = useSearchParams();
  const keyword = params.get('keyword') || '';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);
  const [selectedBrand, setSelectedBrand] = useState('');
  const [selectedPrice, setSelectedPrice] = useState<{ minPrice: number; maxPrice: number } | null>(null);
  const [sort, setSort] = useState(SORT_OPTIONS[0]);
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    setPage(0);
  }, [keyword, selectedBrand, selectedPrice]);

  useEffect(() => {
    fetchProducts();
  }, [keyword, selectedBrand, selectedPrice, page, sort]);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      let res;
      if (keyword && !selectedBrand && !selectedPrice) {
        // keyword only
        res = await searchProducts({ keyword, page, pageSize: 20 });
      } else if (keyword && (selectedBrand || selectedPrice)) {
        // keyword + filters: fetch by keyword, then client-side filter
        res = await searchProducts({ keyword, page: 0, pageSize: 200 });
        let items: Product[] = res.data.data?.content || [];
        if (selectedBrand) items = items.filter(p => p.brand?.toLowerCase() === selectedBrand.toLowerCase());
        if (selectedPrice) items = items.filter(p => p.price >= selectedPrice.minPrice && p.price <= selectedPrice.maxPrice);
        const start = page * 20;
        setProducts(items.slice(start, start + 20));
        setTotalPages(Math.ceil(items.length / 20));
        setTotalElements(items.length);
        return;
      } else if (selectedBrand && selectedPrice) {
        // brand + price: fetch by brand, client-side filter price
        res = await filterByBrand({ brand: selectedBrand, page: 0, pageSize: 200 });
        const items = (res.data.data?.content || []).filter(
          (p: Product) => p.price >= selectedPrice.minPrice && p.price <= selectedPrice.maxPrice
        );
        const start = page * 20;
        setProducts(items.slice(start, start + 20));
        setTotalPages(Math.ceil(items.length / 20));
        setTotalElements(items.length);
        return;
      } else if (selectedBrand) {
        res = await filterByBrand({ brand: selectedBrand, page, pageSize: 20 });
      } else if (selectedPrice) {
        res = await filterByPrice({ minPrice: selectedPrice.minPrice, maxPrice: selectedPrice.maxPrice, page, pageSize: 20 });
      } else {
        res = await getAllProducts({ page, pageSize: 20, sortBy: sort.sortBy, sortDirection: sort.dir });
      }
      setProducts(res.data.data?.content || []);
      setTotalPages(res.data.data?.totalPages || 0);
      setTotalElements(res.data.data?.totalElements || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="search-page">
      <div className="container">
        <div className="search-header">
          <div className="breadcrumb">
            <Link to="/">Trang chủ</Link>
            <span>/</span>
            <span>Tìm kiếm</span>
          </div>
          <h1 className="search-title">
            TÌM KIẾM
            {keyword && <span className="search-keyword"> "{keyword}"</span>}
          </h1>
          {totalElements > 0 && (
            <p className="search-count">Tìm thấy {totalElements} sản phẩm</p>
          )}
        </div>

        <div className="search-layout">
          {/* Filter sidebar */}
          <aside className={`filter-sidebar ${showFilter ? 'open' : ''}`}>
            <div className="filter-section">
              <h3>Thương hiệu</h3>
              <div className="filter-options">
                <label className={`filter-chip ${selectedBrand === '' ? 'active' : ''}`}>
                  <input type="radio" name="brand" checked={selectedBrand === ''} onChange={() => setSelectedBrand('')} />
                  Tất cả
                </label>
                {BRANDS.map(b => (
                  <label key={b} className={`filter-chip ${selectedBrand === b ? 'active' : ''}`}>
                    <input type="radio" name="brand" checked={selectedBrand === b} onChange={() => setSelectedBrand(b)} />
                    {b}
                  </label>
                ))}
              </div>
            </div>

            <div className="filter-section">
              <h3>Mức giá</h3>
              <div className="filter-options">
                <label className={`filter-chip ${selectedPrice === null ? 'active' : ''}`}>
                  <input type="radio" name="price" checked={selectedPrice === null} onChange={() => setSelectedPrice(null)} />
                  Tất cả
                </label>
                {PRICE_RANGES.map((r, i) => (
                  <label key={i} className={`filter-chip ${selectedPrice?.minPrice === r.min ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="price"
                      checked={selectedPrice?.minPrice === r.min}
                      onChange={() => setSelectedPrice({ minPrice: r.min, maxPrice: r.max })}
                    />
                    {r.label}
                  </label>
                ))}
              </div>
            </div>
          </aside>

          {/* Main content */}
          <div className="search-results">
            {/* Sort bar */}
            <div className="sort-bar">
              <button className="filter-toggle-btn" onClick={() => setShowFilter(!showFilter)}>
                <SlidersHorizontal size={16} /> Bộ lọc
              </button>
              <div className="sort-options">
                <span>Sắp xếp:</span>
                {SORT_OPTIONS.map(s => (
                  <button
                    key={s.label}
                    className={`sort-btn ${sort.label === s.label ? 'active' : ''}`}
                    onClick={() => setSort(s)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <ProductGridSkeleton count={20} />
            ) : products.length === 0 ? (
              <div className="empty-results">
                <p>Không tìm thấy sản phẩm phù hợp.</p>
                <Link to="/" className="btn-primary">Về trang chủ</Link>
              </div>
            ) : (
              <>
                <div className="product-grid">
                  {products.map(p => <ProductCard key={p.productId} product={p} />)}
                </div>
                <Pagination
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
