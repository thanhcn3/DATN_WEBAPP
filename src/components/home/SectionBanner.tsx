import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Tag, Zap, ShieldCheck, Headphones } from 'lucide-react';

interface SectionBannerProps {
  categoryId: number;
  categoryName: string;
}

const DESIGNS = [
  {
    gradient: 'linear-gradient(120deg, #1e1b4b 0%, #4338ca 60%, #6366f1 100%)',
    accentBg: 'rgba(165,180,252,0.15)',
    accent: '#a5b4fc',
    label: 'Ưu đãi độc quyền',
    title: (name: string) => `Laptop ${name} giảm đến 30%`,
    sub: 'Số lượng có hạn — Nhanh tay sở hữu ngay hôm nay!',
    icon: <Zap size={52} strokeWidth={1.2} color="rgba(255,255,255,0.12)" />,
    shape: 'circle',
  },
  {
    gradient: 'linear-gradient(120deg, #0c4a6e 0%, #0369a1 55%, #38bdf8 100%)',
    accentBg: 'rgba(125,211,252,0.15)',
    accent: '#7dd3fc',
    label: 'Bảo hành chính hãng',
    title: (name: string) => `${name} — Chính hãng 100%`,
    sub: 'Bảo hành 24 tháng toàn quốc · Hỗ trợ kỹ thuật tận nhà.',
    icon: <ShieldCheck size={52} strokeWidth={1.2} color="rgba(255,255,255,0.12)" />,
    shape: 'ring',
  },
  {
    gradient: 'linear-gradient(120deg, #14532d 0%, #15803d 55%, #4ade80 100%)',
    accentBg: 'rgba(134,239,172,0.15)',
    accent: '#86efac',
    label: 'Combo tiết kiệm',
    title: (name: string) => `Mua ${name} — tặng phụ kiện`,
    sub: 'Tặng kèm chuột không dây + túi chống sốc cao cấp.',
    icon: <Tag size={52} strokeWidth={1.2} color="rgba(255,255,255,0.12)" />,
    shape: 'circle',
  },
  {
    gradient: 'linear-gradient(120deg, #4a044e 0%, #9333ea 55%, #c084fc 100%)',
    accentBg: 'rgba(216,180,254,0.15)',
    accent: '#d8b4fe',
    label: 'Hỗ trợ 24/7',
    title: (name: string) => `Tư vấn ${name} miễn phí`,
    sub: 'Đội ngũ chuyên gia sẵn sàng hỗ trợ bạn bất cứ lúc nào.',
    icon: <Headphones size={52} strokeWidth={1.2} color="rgba(255,255,255,0.12)" />,
    shape: 'ring',
  },
  {
    gradient: 'linear-gradient(120deg, #7f1d1d 0%, #dc2626 55%, #f87171 100%)',
    accentBg: 'rgba(252,165,165,0.15)',
    accent: '#fca5a5',
    label: 'Flash Deal',
    title: (name: string) => `${name} — Flash Deal hôm nay`,
    sub: 'Giảm sốc mỗi ngày từ 8:00 – 10:00 sáng. Đừng bỏ lỡ!',
    icon: <Zap size={52} strokeWidth={1.2} color="rgba(255,255,255,0.12)" />,
    shape: 'circle',
  },
];

const SectionBanner: React.FC<SectionBannerProps> = ({ categoryId, categoryName }) => {
  const d = DESIGNS[categoryId % DESIGNS.length];

  return (
    <div className="section-banner" style={{ background: d.gradient }}>
      {/* bg blobs */}
      <div className="sb-blob sb-blob-1" style={{ background: d.accentBg }} />
      {d.shape === 'ring'
        ? <div className="sb-blob sb-blob-ring" />
        : <div className="sb-blob sb-blob-2" style={{ background: d.accentBg }} />
      }

      {/* Icon background */}
      <div className="sb-icon-bg">{d.icon}</div>

      {/* Content */}
      <div className="sb-content">
        <span className="sb-label" style={{ background: d.accentBg, color: d.accent }}>
          {d.label}
        </span>
        <h3 className="sb-title">{d.title(categoryName)}</h3>
        <p className="sb-sub">{d.sub}</p>
        <Link to={`/category/${categoryId}`} className="sb-cta" style={{ color: '#0f172a', background: d.accent }}>
          Xem ngay <ArrowRight size={15} />
        </Link>
      </div>

      {/* Right percent decoration */}
      <div className="sb-deco">
        <div className="sb-deco-inner" style={{ color: 'rgba(255,255,255,0.07)', fontWeight: 900, fontSize: 96, lineHeight: 1, userSelect: 'none', letterSpacing: -4 }}>
          SALE
        </div>
      </div>
    </div>
  );
};

export default SectionBanner;
