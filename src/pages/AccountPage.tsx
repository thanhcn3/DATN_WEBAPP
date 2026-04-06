import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User, ShoppingBag, MapPin, Eye, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const AccountSidebar: React.FC = () => {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const links = [
    { to: '/account', label: 'Thông tin tài khoản', icon: <User size={16} /> },
    { to: '/orders', label: 'Quản lý đơn hàng', icon: <ShoppingBag size={16} /> },
    { to: '/account/address', label: 'Địa chỉ nhận hàng', icon: <MapPin size={16} /> },
    { to: '/viewed-products', label: 'Sản phẩm đã xem', icon: <Eye size={16} /> },
  ];
  return (
    <aside className="account-sidebar">
      <div className="account-welcome">
        <div className="account-avatar">
          {user?.fullName?.[0]?.toUpperCase() || 'U'}
        </div>
        <div>
          <p className="account-name">{user?.fullName}</p>
          <p className="account-email">{user?.email}</p>
        </div>
      </div>
      <nav className="account-nav">
        {links.map(l => (
          <Link
            key={l.to}
            to={l.to}
            className={`account-nav-link ${pathname === l.to ? 'active' : ''}`}
          >
            {l.icon} {l.label} <ChevronRight size={14} />
          </Link>
        ))}
      </nav>
    </aside>
  );
};

const AccountPage: React.FC = () => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm({
      fullName: user?.fullName || '',
      email: user?.email || '',
      phone: user?.phone || '',
    });
  }, [user]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="account-page">
      <div className="container">
        <div className="account-layout">
          <AccountSidebar />
          <div className="account-content">
            <h2 className="account-section-title">Thông tin tài khoản</h2>
            <form onSubmit={handleSave} className="account-form">
              <div className="form-row">
                <label>Họ và tên</label>
                <input
                  value={form.fullName}
                  onChange={e => setForm(p => ({ ...p, fullName: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Số điện thoại</label>
                <input
                  value={form.phone}
                  onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div className="form-row">
                <label>Ngày sinh</label>
                <input type="date" />
              </div>
              <div className="form-row">
                <label>Giới tính</label>
                <select>
                  <option>Nam</option>
                  <option>Nữ</option>
                  <option>Khác</option>
                </select>
              </div>
              {saved && <p className="form-success">Lưu thành công!</p>}
              <button type="submit" className="btn-primary">Lưu thay đổi</button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export { AccountSidebar };
export default AccountPage;
