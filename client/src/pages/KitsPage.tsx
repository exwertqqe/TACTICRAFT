import React, { useEffect, useState } from 'react';
import { ProductService } from '../services/product.service';
import type { Product } from '../types';
import ProductCard from '../components/ui/ProductCard';
import './KitsPage.css';

import nabor1 from '../assets/nabor1.png';
import nabor2 from '../assets/nabor2.png';
import nabor3 from '../assets/nabor3.png';
import BannerSlider from '../components/ui/BannerSlider';

const KitsPage: React.FC = () => {
  const [kits, setKits] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const staticBanners = [
    { id: 1, image: nabor1, link: '/product/196', title: 'Комплект Штурмовик' },
    { id: 2, image: nabor2, link: '/product/217', title: 'Комплект Розвідник' },
    { id: 3, image: nabor3, link: '/product/197', title: 'Комплект Оператор' }
  ];

  useEffect(() => {
    const fetchKits = async () => {
      try {
        setLoading(true);
        const data = await ProductService.getAll('', true);
        setKits(data);
      } catch (error) {
        console.error('Failed to fetch kits:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchKits();
  }, []);

  if (loading) {
    return <div className="loading-container">Завантаження комплектів...</div>;
  }

  return (
    <div className="kits-page">
      <div className="kits-hero-section container" style={{ marginTop: '20px' }}>
        <BannerSlider slides={staticBanners} height="auto" />
      </div>

      <div className="kits-page-content container">
        {/* Grid Section */}
        <div className="kits-grid-section">
          <h2 className="kits-section-title">Каталог комплектів</h2>
          {kits.length === 0 ? (
            <p className="no-kits-message">Комплекти поки не додані. Слідкуйте за оновленнями!</p>
          ) : (
            <div className="product-grid kits-product-grid">
              {kits.map(kit => (
                <ProductCard key={kit.id} product={kit} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KitsPage;
