import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';
import Footer from './Footer';
import Baner3D from '../../assets/baner3d.png';
import BanerConf from '../../assets/banerconf.png';
import './Layout.css';

const Layout: React.FC = () => {
  const location = useLocation();
  const showSidebar = location.pathname === '/';
  
  // Show banner only on the home page
  const showRightBanner = location.pathname === '/';

  return (
    <div className="app-layout">
      <Header />
      <div className="main-container">
        {showSidebar && <Sidebar />}
        <main className="content">
          <Outlet />
        </main>
        {showRightBanner && (
          <aside className="promo-banner-aside" style={{ 
            width: '280px', 
            flexShrink: 0, 
            marginTop: '520px',
            alignSelf: 'flex-start',
            display: 'flex', 
            flexDirection: 'column', 
            gap: '20px' 
          }}>
            <Link to="/3d-models" style={{ display: 'block', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)'; }}>
              <img src={Baner3D} alt="3D Моделі Спорядження" style={{ width: '100%', display: 'block' }} />
            </Link>
            
            <Link to="/configurator" style={{ display: 'block', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 4px 15px rgba(0,0,0,0.08)', transition: 'transform 0.3s ease, box-shadow 0.3s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 15px rgba(0,0,0,0.08)'; }}>
              <img src={BanerConf} alt="Конфігуратор Спорядження" style={{ width: '100%', display: 'block' }} />
            </Link>
          </aside>
        )}
      </div>
      <Footer />
    </div>
  );
};

export default Layout;
