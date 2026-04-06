import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Youtube, Phone, Mail, MapPin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          {/* About */}
          <div className="footer-col">
            <h3 className="footer-logo">LAP STORE</h3>
            <p className="footer-desc">
              Hệ thống bán lẻ laptop & linh kiện máy tính uy tín hàng đầu Việt Nam.
              Cam kết chính hãng - Giá tốt nhất.
            </p>
            <div className="footer-socials">
              <a href="#" aria-label="Facebook"><Facebook size={20} /></a>
              <a href="#" aria-label="Youtube"><Youtube size={20} /></a>
            </div>
          </div>

          {/* Policy */}
          <div className="footer-col">
            <h4 className="footer-heading">CHÍNH SÁCH</h4>
            <ul className="footer-links">
              <li><Link to="#">Chính sách bảo hành</Link></li>
              <li><Link to="#">Chính sách đổi trả</Link></li>
              <li><Link to="#">Chính sách bảo mật</Link></li>
              <li><Link to="#">Điều khoản dịch vụ</Link></li>
              <li><Link to="#">Phương thức vận chuyển</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div className="footer-col">
            <h4 className="footer-heading">TỔNG ĐÀI HỖ TRỢ</h4>
            <ul className="footer-links">
              <li>
                <Phone size={14} />
                <span>Mua hàng: <strong>1800 6975</strong></span>
              </li>
              <li>
                <Phone size={14} />
                <span>Bảo hành: <strong>1900 6173</strong></span>
              </li>
              <li>
                <Mail size={14} />
                <span>support@lapstore.com.vn</span>
              </li>
              <li>
                <MapPin size={14} />
                <span>Toàn quốc (7:30 - 22:00)</span>
              </li>
            </ul>
          </div>

          {/* Payment */}
          <div className="footer-col">
            <h4 className="footer-heading">THANH TOÁN</h4>
            <div className="payment-methods">
              <span className="payment-badge">VNPay</span>
              <span className="payment-badge">COD</span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© Thanhcn3 Technology. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
