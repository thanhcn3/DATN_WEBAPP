import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import type { Category } from '../../types';

interface MegaMenuProps {
  categories: Category[];
  onClose: () => void;
}

const MegaMenu: React.FC<MegaMenuProps> = ({ categories, onClose }) => {
  const [activeId, setActiveId] = useState<number | null>(
    categories.length > 0 ? categories[0].categoryId : null
  );

  useEffect(() => {
    if (categories.length > 0 && activeId === null) {
      setActiveId(categories[0].categoryId);
    }
  }, [categories]);

  const activeCategory = categories.find(c => c.categoryId === activeId) ?? categories[0];

  if (categories.length === 0) {
    return (
      <div className="mega-menu">
        <div className="mega-menu-loading">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="skeleton-line" style={{ width: `${60 + i * 8}%`, marginBottom: 10 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="mega-menu">
      {/* Left: parent list */}
      <div className="mega-menu-parents">
        {categories.map(cat => (
          <div
            key={cat.categoryId}
            className={`mega-menu-parent-item ${cat.categoryId === activeId ? 'active' : ''}`}
            onMouseEnter={() => setActiveId(cat.categoryId)}
          >
            <Link to={`/category/${cat.categoryId}`} className="mega-menu-parent-link" onClick={onClose}>
              {cat.name}
            </Link>
            <ChevronRight size={14} className="mega-menu-arrow" />
          </div>
        ))}
      </div>

      {/* Right: children of active parent */}
      <div className="mega-menu-children">
        {activeCategory && (
          <>
            <div className="mega-menu-children-header">
              <Link to={`/category/${activeCategory.categoryId}`} className="mega-menu-children-title" onClick={onClose}>
                {activeCategory.name}
              </Link>
              <Link to={`/category/${activeCategory.categoryId}`} className="mega-menu-view-all" onClick={onClose}>
                Xem tất cả →
              </Link>
            </div>
            {activeCategory.subcategories && activeCategory.subcategories.length > 0 ? (
              <div className="mega-menu-children-grid">
                {activeCategory.subcategories.map(child => (
                  <Link
                    key={child.categoryId}
                    to={`/category/${child.categoryId}`}
                    className="mega-menu-child-item"
                    onClick={onClose}
                  >
                    <span className="mega-menu-child-name">{child.name}</span>
                    {child.subcategories && child.subcategories.length > 0 && (
                      <ul className="mega-menu-grandchild-list">
                        {child.subcategories.map(gc => (
                          <li key={gc.categoryId}>
                            <Link to={`/category/${gc.categoryId}`} onClick={onClose}>{gc.name}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </Link>
                ))}
              </div>
            ) : (
              <p className="mega-menu-no-children">Không có danh mục con.</p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MegaMenu;
