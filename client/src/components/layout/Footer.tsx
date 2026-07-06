import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-content">
          <div className="footer-section">
            <h4>TACTICRAFT</h4>
            <p>Магазин професійного військового спорядження.</p>
          </div>
          <div className="footer-section">
            <h4>Клієнтам</h4>
            <ul>
              <li><Link to="/about">Про нас</Link></li>
              <li><Link to="/delivery">Доставка та оплата</Link></li>
              <li><Link to="/returns">Обмін та повернення</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Контакти</h4>
            <p>+380 99 999 99 99</p>
            <p>tacticraft@gmail.com</p>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 TACTICRAFT. Всі права захищені.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
