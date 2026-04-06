import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag, Zap, Gift, Truck } from 'lucide-react';

interface BannerSlide {
  id: number;
  tag: string;
  title: string;
  subtitle: string;
  cta: string;
  ctaLink: string;
  gradient: string;
  accentColor: string;
  visual: React.ReactNode;
}

const slides: BannerSlide[] = [
  {
    id: 1,
    tag: 'Siêu khuyến mãi',
    title: 'SALE HÈ 2026',
    subtitle: 'Giảm đến 40% toàn bộ Laptop gaming — Số lượng có hạn, nhanh tay hưởng ưu đãi!',
    cta: 'Mua ngay',
    ctaLink: '/search?sort=discount',
    gradient: 'linear-gradient(120deg, #1e1b4b 0%, #312e81 40%, #4338ca 100%)',
    accentColor: '#818cf8',
    visual: (
      <div className="promo-visual promo-visual-sale">
        <div className="promo-badge-big">-40%</div>
        <div className="promo-sparkles">
          <span />
          <span />
          <span />
          <span />
        </div>
      </div>
    ),
  },
  {
    id: 2,
    tag: 'Sự kiện tháng 3',
    title: 'LAPTOP MỚI RA MẮT',
    subtitle: 'Cập nhật dòng sản phẩm mới nhất 2026 — Thiết kế mỏng nhẹ, chip AI thế hệ mới.',
    cta: 'Khám phá',
    ctaLink: '/search',
    gradient: 'linear-gradient(120deg, #0c4a6e 0%, #0369a1 45%, #0ea5e9 100%)',
    accentColor: '#7dd3fc',
    visual: (
      <div className="promo-visual promo-visual-new">
        <div className="promo-ribbon">NEW</div>
        <div className="promo-circles">
          <span />
          <span />
        </div>
      </div>
    ),
  },
  {
    id: 3,
    tag: 'Ưu đãi độc quyền',
    title: 'MIỄN PHÍ VẬN CHUYỂN',
    subtitle: 'Tất cả đơn hàng từ 5 triệu đồng — Giao hàng toàn quốc trong 24–48 giờ.',
    cta: 'Xem ưu đãi',
    ctaLink: '/search',
    gradient: 'linear-gradient(120deg, #14532d 0%, #15803d 45%, #16a34a 100%)',
    accentColor: '#86efac',
    visual: (
      <div className="promo-visual promo-visual-ship">
        <Truck size={72} strokeWidth={1.2} color="rgba(255,255,255,0.15)" />
        <div className="promo-free-tag">FREE SHIP</div>
      </div>
    ),
  },
];

const PromoBanner: React.FC = () => {
  const [active, setActive] = useState(0);
  const [animating, setAnimating] = useState(false);

  // Auto-slide every 5s
  useEffect(() => {
    const id = setInterval(() => {
      goTo((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(id);
  }, []);

  function goTo(indexOrUpdater: number | ((prev: number) => number)) {
    setAnimating(true);
    setTimeout(() => {
      setActive(typeof indexOrUpdater === 'function' ? indexOrUpdater(active) : indexOrUpdater);
      setAnimating(false);
    }, 300);
  }

  const slide = slides[active];

  return (
    <section className="promo-banner-section">
      {/* Main banner */}
      <div
        className={`promo-banner-main${animating ? ' promo-banner-fade' : ''}`}
        style={{ background: slide.gradient }}
      >
        {/* Decorative bg shapes */}
        <div className="promo-bg-shape promo-bg-shape-1" />
        <div className="promo-bg-shape promo-bg-shape-2" />

        {/* Left: content */}
        <div className="promo-content">
          <span className="promo-tag" style={{ background: 'rgba(255,255,255,0.15)', color: slide.accentColor }}>
            <Tag size={12} />
            {slide.tag}
          </span>
          <h2 className="promo-title" style={{ color: 'white' }}>{slide.title}</h2>
          <p className="promo-subtitle">{slide.subtitle}</p>
          <Link to={slide.ctaLink} className="promo-cta" style={{ background: slide.accentColor }}>
            {slide.cta}
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Right: visual */}
        <div className="promo-right">
          {slide.visual}
        </div>
      </div>

      {/* Bottom: 3 mini promo cards + dots */}
      <div className="promo-bottom-row">
        {/* Mini info cards */}
        <div className="promo-mini-cards">
          <div className="promo-mini-card">
            <div className="promo-mini-icon" style={{ background: '#fef3c7', color: '#d97706' }}>
              <Zap size={18} />
            </div>
            <div>
              <p className="promo-mini-title">Flash Sale mỗi ngày</p>
              <p className="promo-mini-sub">8:00 – 10:00 sáng hằng ngày</p>
            </div>
          </div>
          <div className="promo-mini-card">
            <div className="promo-mini-icon" style={{ background: '#dbeafe', color: '#2563eb' }}>
              <Gift size={18} />
            </div>
            <div>
              <p className="promo-mini-title">Quà tặng kèm</p>
              <p className="promo-mini-sub">Túi đựng laptop & tai nghe</p>
            </div>
          </div>
          <div className="promo-mini-card">
            <div className="promo-mini-icon" style={{ background: '#dcfce7', color: '#15803d' }}>
              <Truck size={18} />
            </div>
            <div>
              <p className="promo-mini-title">Giao hàng nhanh</p>
              <p className="promo-mini-sub">Toàn quốc 24h – 48h</p>
            </div>
          </div>
          <div className="promo-mini-card">
            <div className="promo-mini-icon" style={{ background: '#f3e8ff', color: '#9333ea' }}>
              <Tag size={18} />
            </div>
            <div>
              <p className="promo-mini-title">Trả góp 0%</p>
              <p className="promo-mini-sub">Qua thẻ tín dụng mọi ngân hàng</p>
            </div>
          </div>
        </div>

        {/* Slide dots */}
        <div className="promo-dots">
          {slides.map((s, i) => (
            <button
              key={s.id}
              className={`promo-dot${active === i ? ' active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
