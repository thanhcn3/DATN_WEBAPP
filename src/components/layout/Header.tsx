import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, Search, Phone, ChevronDown, Menu, X, Bell } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { getRootCategories } from '../../api/categoryApi';
import { notificationApi, type NotificationItem } from '../../api/notificationApi';
import type { Category } from '../../types';
import MegaMenu from './MegaMenu';

const Header: React.FC = () => {
  const { user, isAuthenticated, logout, openModal } = useAuth();
  const { totalItems } = useCart();
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [userDropdown, setUserDropdown] = useState(false);
  const [notificationDropdown, setNotificationDropdown] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getRootCategories()
      .then(res => setCategories(res.data.data ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMegaMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserDropdown(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(e.target as Node)) {
        setNotificationDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const fetchNotifications = async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      const [listRes, unreadRes] = await Promise.all([
        notificationApi.getMyList(10),
        notificationApi.getMyUnreadCount(),
      ]);
      setNotifications(listRes.data.data ?? []);
      setUnreadCount(unreadRes.data.data?.unreadCount ?? 0);
    } catch {
      // Keep UI stable when notification API is temporarily unavailable.
    }
  };

  useEffect(() => {
    fetchNotifications();
    if (!isAuthenticated) return;

    const timer = window.setInterval(fetchNotifications, 10000);
    return () => window.clearInterval(timer);
  }, [isAuthenticated]);

  const handleClickNotification = async (item: NotificationItem) => {
    try {
      if (!item.isRead) {
        await notificationApi.markMyAsRead(item.id);
      }
    } catch {
      // Ignore read error to keep navigation flow.
    } finally {
      setNotificationDropdown(false);
      fetchNotifications();
      if (item.orderId) {
        navigate('/orders');
      }
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationApi.markAllMyAsRead();
      fetchNotifications();
    } catch {
      // No-op
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      navigate(`/search?keyword=${encodeURIComponent(keyword.trim())}`);
      setKeyword('');
    }
  };

  return (
    <header className="header">
      {/* Top bar */}
      <div className="header-topbar">
        <div className="container">
          <div className="topbar-content">
            <div className="topbar-left">
              <span><Phone size={14} /> Hotline: <strong>1800 6975</strong></span>
              <span><Phone size={14} /> Hỗ trợ: <strong>1800 6173</strong></span>
            </div>
            <div className="topbar-right">
              <Link to="/orders">Tra cứu đơn hàng</Link>
              <Link to="/account">Thông tin tài khoản</Link>
              <a href="#">Hệ thống cửa hàng</a>
            </div>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="header-main">
        <div className="container">
          <div className="header-main-content">
            {/* Logo */}
            <Link to="/" className="logo">
              <span className="logo-text">LAP STORE</span>
            </Link>

            {/* Search */}
            <form className="search-form" onSubmit={handleSearch}>
              <input
                type="text"
                placeholder="Bạn cần tìm gì?"
                value={keyword}
                onChange={e => setKeyword(e.target.value)}
                className="search-input"
              />
              <button type="submit" className="search-btn">
                <Search size={18} />
              </button>
            </form>

            {/* Icons */}
            <div className="header-icons">
              <Link to="/cart" className="icon-btn cart-icon">
                <ShoppingCart size={22} />
                {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
                <span className="icon-label">Giỏ hàng</span>
              </Link>

              {isAuthenticated && (
                <div ref={notificationRef} className="icon-btn user-dropdown-wrapper">
                  <button className="icon-btn notification-trigger" onClick={() => setNotificationDropdown(!notificationDropdown)}>
                    <Bell size={22} />
                    {unreadCount > 0 && <span className="cart-badge notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>}
                    <span className="icon-label">Thông báo</span>
                  </button>
                  {notificationDropdown && (
                    <div className="user-dropdown notification-dropdown">
                      <div className="notification-header">
                        <strong>Thông báo</strong>
                        {unreadCount > 0 && (
                          <button type="button" onClick={handleMarkAllRead}>Đọc tất cả</button>
                        )}
                      </div>
                      {notifications.length === 0 ? (
                        <p className="notification-empty">Chưa có thông báo</p>
                      ) : (
                        notifications.map((item) => (
                          <button
                            type="button"
                            key={item.id}
                            onClick={() => handleClickNotification(item)}
                            className={`notification-item ${item.isRead ? 'read' : 'unread'}`}
                          >
                            <span className="notification-title">{item.title}</span>
                            <span className="notification-message">{item.message}</span>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              )}

              <div ref={userRef} className="icon-btn user-dropdown-wrapper">
                {isAuthenticated ? (
                  <>
                    <button className="icon-btn" onClick={() => setUserDropdown(!userDropdown)}>
                      <User size={22} />
                      <span className="icon-label">{user?.fullName?.split(' ').pop() || 'Tài khoản'}</span>
                    </button>
                    {userDropdown && (
                      <div className="user-dropdown">
                        <Link to="/account" onClick={() => setUserDropdown(false)}>Thông tin tài khoản</Link>
                        <Link to="/orders" onClick={() => setUserDropdown(false)}>Quản lý đơn hàng</Link>
                        <Link to="/viewed-products" onClick={() => setUserDropdown(false)}>Sản phẩm đã xem</Link>
                        <button onClick={() => { logout(); setUserDropdown(false); }}>Đăng xuất</button>
                      </div>
                    )}
                  </>
                ) : (
                  <button className="icon-btn" onClick={() => openModal('login')}>
                    <User size={22} />
                    <span className="icon-label">Đăng nhập</span>
                  </button>
                )}
              </div>

              <button className="icon-btn mobile-menu-btn" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
                {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Nav bar */}
      <div className="header-nav">
        <div className="container">
          <div className="nav-content">
            {/* Mega menu trigger */}
            <div ref={menuRef} className="mega-menu-wrapper">
              <button
                className="nav-all-categories"
                onClick={() => setMegaMenuOpen(!megaMenuOpen)}
              >
                <Menu size={18} />
                <span>Danh mục</span>
                <ChevronDown size={14} />
              </button>
              {megaMenuOpen && (
                <MegaMenu
                  categories={categories}
                  onClose={() => setMegaMenuOpen(false)}
                />
              )}
            </div>

            <nav className="nav-links">
              {categories.map(cat => (
                <div key={cat.categoryId} className="nav-link-wrapper">
                  <Link to={`/category/${cat.categoryId}`} className="nav-link">
                    {cat.name}
                  </Link>
                  {cat.subcategories && cat.subcategories.length > 0 && (
                    <div className="nav-dropdown">
                      {cat.subcategories.map(sub => (
                        <Link key={sub.categoryId} to={`/category/${sub.categoryId}`} className="nav-dropdown-item">
                          {sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu">
          <div className="container">
            {!isAuthenticated ? (
              <div className="mobile-auth">
                <button className="btn-primary" onClick={() => { openModal('login'); setMobileMenuOpen(false); }}>Đăng nhập</button>
                <button className="btn-outline" onClick={() => { openModal('register'); setMobileMenuOpen(false); }}>Đăng ký</button>
              </div>
            ) : (
              <div className="mobile-user">
                <span>Xin chào, <strong>{user?.fullName}</strong></span>
                <button onClick={() => { logout(); setMobileMenuOpen(false); }}>Đăng xuất</button>
              </div>
            )}
            <nav className="mobile-nav">
              {categories.map(cat => (
                <Link key={cat.categoryId} to={`/category/${cat.categoryId}`} onClick={() => setMobileMenuOpen(false)}>
                  {cat.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
