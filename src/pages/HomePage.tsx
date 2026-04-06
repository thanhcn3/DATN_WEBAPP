import React, { useEffect, useState } from 'react';
import FlashSale from '../components/home/FlashSale';
import CategorySection from '../components/home/CategorySection';
import { getRootCategories } from '../api/categoryApi';
import type { Category } from '../types';

const HomePage: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    getRootCategories()
      .then(res => setCategories(res.data.data ?? []))
      .catch(() => {});
  }, []);

  return (
    <div className="home-page">
      <div className="container">
        <FlashSale />
      </div>

      {/* Category quick tabs */}
      {categories.length > 0 && (
        <div className="container">
          <div className="home-quick-tabs">
            {categories.map(cat => (
              <a key={cat.categoryId} href={`#category-${cat.categoryId}`} className="quick-tab">
                {cat.name.toUpperCase()}
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Dynamic category sections */}
      {categories.map(cat => (
        <div key={cat.categoryId} className="container" id={`category-${cat.categoryId}`}>
          <CategorySection
            categoryId={cat.categoryId}
            title={cat.name}
            tabs={
              cat.subcategories && cat.subcategories.length > 0
                ? cat.subcategories.map(sub => ({ label: sub.name, id: sub.categoryId }))
                : undefined
            }
          />
        </div>
      ))}
    </div>
  );
};

export default HomePage;
