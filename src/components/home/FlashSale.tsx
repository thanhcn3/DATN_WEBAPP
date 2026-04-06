import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Product } from '../../types';
import { getAllProducts } from '../../api/productApi';
import ProductCard from '../common/ProductCard';

interface FlashSaleProps {
  endTime?: Date;
}

const FlashSale: React.FC<FlashSaleProps> = ({ endTime }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [countdown, setCountdown] = useState({ h: 0, m: 0, s: 0 });
  const itemsPerSlide = 5;

  useEffect(() => {
    getAllProducts({ page: 0, pageSize: 10, sortBy: 'createdAt', sortDirection: 'DESC' })
      .then(res => setProducts(res.data.data?.content || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const target = endTime || new Date(Date.now() + 2 * 60 * 60 * 1000);
    const tick = () => {
      const diff = target.getTime() - Date.now();
      if (diff <= 0) { setCountdown({ h: 0, m: 0, s: 0 }); return; }
      setCountdown({
        h: Math.floor(diff / 3600000),
        m: Math.floor((diff % 3600000) / 60000),
        s: Math.floor((diff % 60000) / 1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [endTime]);

  const pad = (n: number) => String(n).padStart(2, '0');
  const totalSlides = Math.ceil(products.length / itemsPerSlide);

  return (
    <section className="flash-sale">
      <div className="flash-sale-header">
        <div className="flash-sale-title">
          <span className="flash-icon">⚡</span>
          <h2>FLASH SALE</h2>
          <span className="flash-sub">Kết thúc sau:</span>
          <div className="countdown">
            <span>{pad(countdown.h)}</span>
            <span>:</span>
            <span>{pad(countdown.m)}</span>
            <span>:</span>
            <span>{pad(countdown.s)}</span>
          </div>
        </div>
        <Link to="/search" className="view-all-link">Xem tất cả →</Link>
      </div>

      <div className="flash-sale-carousel">
        {totalSlides > 1 && (
          <button
            className="carousel-btn prev"
            onClick={() => setCurrentSlide(p => Math.max(0, p - 1))}
            disabled={currentSlide === 0}
          >
            <ChevronLeft size={20} />
          </button>
        )}
        <div className="carousel-track">
          <div
            className="carousel-inner"
            style={{ transform: `translateX(-${currentSlide * 100}%)` }}
          >
            {Array.from({ length: totalSlides }).map((_, si) => (
              <div key={si} className="carousel-page">
                {products.slice(si * itemsPerSlide, (si + 1) * itemsPerSlide).map(p => (
                  <ProductCard key={p.productId} product={p} />
                ))}
              </div>
            ))}
          </div>
        </div>
        {totalSlides > 1 && (
          <button
            className="carousel-btn next"
            onClick={() => setCurrentSlide(p => Math.min(totalSlides - 1, p + 1))}
            disabled={currentSlide === totalSlides - 1}
          >
            <ChevronRight size={20} />
          </button>
        )}
      </div>
    </section>
  );
};

export default FlashSale;
