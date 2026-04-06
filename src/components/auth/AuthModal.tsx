import React, { useState } from 'react';
import { X, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { login as loginApi, register as registerApi } from '../../api/authApi';

const AuthModal: React.FC = () => {
  const { modalType, closeModal, openModal, login } = useAuth();
  const { syncCart } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [loginTab, setLoginTab] = useState<'email' | 'phone'>('email');
  const [forgotTab, setForgotTab] = useState<'phone' | 'email'>('phone');

  // Login form
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  // Register form
  const [regForm, setRegForm] = useState({
    username: '', password: '', confirmPassword: '',
    email: '', fullName: '', phone: '',
  });
  // Forgot form
  const [forgotInput, setForgotInput] = useState('');

  if (!modalType) return null;

  const reset = () => {
    setError('');
    setSuccess('');
    setLoading(false);
    setShowPass(false);
    setShowConfirmPass(false);
  };

  const handleClose = () => {
    reset();
    closeModal();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await loginApi({ username: loginForm.username, password: loginForm.password });
      const loginData = res.data.data;
      await login(loginData.accessToken, loginData.refreshToken);
      await syncCart();
      handleClose();
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Đăng nhập thất bại. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!regForm.username.trim()) {
      setError('Vui lòng nhập tên đăng nhập.');
      return;
    }
    if (!regForm.fullName.trim()) {
      setError('Vui lòng nhập họ và tên.');
      return;
    }
    if (!/^\d{9,11}$/.test(regForm.phone)) {
      setError('Số điện thoại không hợp lệ (9–11 chữ số).');
      return;
    }
    if (regForm.password.length < 6) {
      setError('Mật khẩu phải có ít nhất 6 ký tự.');
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setLoading(true);
    try {
      await registerApi(regForm);
      setSuccess('Đăng ký thành công! Đang chuyển sang đăng nhập...');
      setTimeout(() => { reset(); openModal('login'); }, 1800);
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Đăng ký thất bại. Vui lòng thử lại.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleForgot = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess('Hướng dẫn đặt lại mật khẩu đã được gửi!');
  };

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <button className="modal-close" onClick={handleClose}><X size={20} /></button>

        {/* LOGIN */}
        {modalType === 'login' && (
          <>
            <h2 className="modal-title">ĐĂNG NHẬP HOẶC TẠO TÀI KHOẢN</h2>
            <div className="modal-tabs">
              <button
                className={`modal-tab ${loginTab === 'phone' ? 'active' : ''}`}
                onClick={() => setLoginTab('phone')}
              >Đăng nhập bằng số điện thoại</button>
              <button
                className={`modal-tab ${loginTab === 'email' ? 'active' : ''}`}
                onClick={() => setLoginTab('email')}
              >Đăng nhập bằng email</button>
            </div>

            <form onSubmit={handleLogin} className="modal-form">
              <input
                type="text"
                placeholder={loginTab === 'phone' ? 'Số điện thoại' : 'Email'}
                value={loginForm.username}
                onChange={e => setLoginForm(p => ({ ...p, username: e.target.value }))}
                required
              />
              <div className="input-password">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Mật khẩu"
                  value={loginForm.password}
                  onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))}
                  required
                />
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <button type="button" className="forgot-link" onClick={() => { reset(); openModal('forgotPassword'); }}>
                Quên mật khẩu?
              </button>
              {error && <p className="form-error">{error}</p>}
              <button type="submit" className="btn-primary full" disabled={loading}>
                {loading ? 'Đang xử lý...' : 'ĐĂNG NHẬP'}
              </button>
            </form>

            <p className="modal-footer-text">
              Bạn chưa có tài khoản?{' '}
              <button className="link-btn" onClick={() => { reset(); openModal('register'); }}>
                Đăng ký ngay!
              </button>
            </p>
          </>
        )}

        {/* REGISTER */}
        {modalType === 'register' && (
          <>
            <h2 className="modal-title">ĐĂNG KÝ TÀI KHOẢN</h2>

            <form onSubmit={handleRegister} className="modal-form">
              <input
                type="text"
                placeholder="Tên đăng nhập *"
                value={regForm.username}
                onChange={e => setRegForm(p => ({ ...p, username: e.target.value }))}
                required
                autoComplete="username"
              />
              <input
                type="text"
                placeholder="Họ và tên *"
                value={regForm.fullName}
                onChange={e => setRegForm(p => ({ ...p, fullName: e.target.value }))}
                required
              />
              <input
                type="email"
                placeholder="Email *"
                value={regForm.email}
                onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))}
                required
                autoComplete="email"
              />
              <input
                type="tel"
                placeholder="Số điện thoại *"
                value={regForm.phone}
                onChange={e => setRegForm(p => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))}
                required
              />
              <div className="input-password">
                <input
                  type={showPass ? 'text' : 'password'}
                  placeholder="Mật khẩu * (ít nhất 6 ký tự)"
                  value={regForm.password}
                  onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))}
                  required
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowPass(!showPass)}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              <div className="input-password">
                <input
                  type={showConfirmPass ? 'text' : 'password'}
                  placeholder="Xác nhận mật khẩu *"
                  value={regForm.confirmPassword}
                  onChange={e => setRegForm(p => ({ ...p, confirmPassword: e.target.value }))}
                  required
                  autoComplete="new-password"
                />
                <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)}>
                  {showConfirmPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {error && <p className="form-error">{error}</p>}
              {success && <p className="form-success">{success}</p>}
              <button type="submit" className="btn-primary full" disabled={loading || !!success}>
                {loading ? 'Đang xử lý...' : 'TẠO TÀI KHOẢN'}
              </button>
            </form>

            <p className="modal-footer-text">
              Bạn đã có tài khoản?{' '}
              <button className="link-btn" onClick={() => { reset(); openModal('login'); }}>
                Đăng nhập!
              </button>
            </p>
          </>
        )}

        {/* FORGOT PASSWORD */}
        {modalType === 'forgotPassword' && (
          <>
            <h2 className="modal-title">QUÊN MẬT KHẨU</h2>
            <div className="modal-tabs">
              <button
                className={`modal-tab ${forgotTab === 'phone' ? 'active' : ''}`}
                onClick={() => setForgotTab('phone')}
              >Qua số điện thoại</button>
              <button
                className={`modal-tab ${forgotTab === 'email' ? 'active' : ''}`}
                onClick={() => setForgotTab('email')}
              >Qua email</button>
            </div>

            <form onSubmit={handleForgot} className="modal-form">
              <input
                type={forgotTab === 'phone' ? 'tel' : 'email'}
                placeholder={forgotTab === 'phone' ? 'Số điện thoại' : 'Email'}
                value={forgotInput}
                onChange={e => setForgotInput(e.target.value)}
                required
              />
              {success && <p className="form-success">{success}</p>}
              <button type="submit" className="btn-primary full">Xác nhận</button>
            </form>

            <p className="modal-footer-text">
              Bạn chưa có tài khoản?{' '}
              <button className="link-btn" onClick={() => { reset(); openModal('register'); }}>
                Đăng ký ngay!
              </button>
            </p>
            <p className="modal-footer-text" style={{ marginTop: '6px' }}>
              <button className="link-btn" onClick={() => { reset(); openModal('login'); }}>
                Quay lại đăng nhập
              </button>
            </p>
          </>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
