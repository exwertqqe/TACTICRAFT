import React, { useEffect, useState } from 'react';
import { ProductService } from '../services/product.service';
import type { Product } from '../types';
import ProductCard from '../components/ui/ProductCard';
import BannerSlider from '../components/ui/BannerSlider';
import FeaturesSection from '../components/ui/FeaturesSection';
import { ChevronLeft, ChevronRight } from 'lucide-react';

// Import banner images
import Baner1 from '../assets/baner1.png';
import Baner2 from '../assets/baner2.png';
import Baner3 from '../assets/baner3.jpg';
const HomePage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 20; // 10 rows of 2 (on mobile) or 5 rows of 4 (on desktop) - roughly 20 items.

  // Banner Data
  const bannerSlides = [
    { id: 1, image: Baner1, link: '/category/9' },
    { id: 2, image: Baner2, link: '/category/3' },
    { id: 3, image: Baner3, link: '/category/10' },
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const data = await ProductService.getPaginated({ page, limit });
        setProducts(data.products);
        setTotalPages(data.totalPages);
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    // Scroll to top of products when page changes, taking header into account
    if (page > 1) {
      window.scrollTo({ top: 600, behavior: 'smooth' });
    }
  }, [page]);

  // Load recently viewed on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('RECENTLY_VIEWED_PRODUCTS');
      if (stored) {
        setRecentlyViewed(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse recently viewed', e);
    }
  }, []);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  return (
    <div className="home-page container" style={{ padding: '20px 0' }}>
      <BannerSlider slides={bannerSlides} />
      
      <FeaturesSection />

      {recentlyViewed.length > 0 && (
        <div className="recently-viewed-section" style={{marginBottom: '40px', marginTop: '20px'}}>
          <h2 style={{marginBottom: '20px', color: 'var(--color-primary)'}}>Ви нещодавно переглядали</h2>
          <div className="product-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            {recentlyViewed.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      )}

      <h2 style={{marginBottom: '20px', color: 'var(--color-primary)'}}>Популярні товари</h2>
      
      {loading ? (
        <p>Завантаження...</p>
      ) : (
        <>
          <div className="product-grid" style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
            gap: '20px'
          }}>
            {products.length > 0 ? (
              products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <p>Товарів поки немає.</p>
            )}
          </div>
          
          {totalPages > 1 && (
            <div className="pagination" style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '10px',
              marginTop: '40px'
            }}>
              <button 
                onClick={() => handlePageChange(page - 1)} 
                disabled={page === 1}
                className="btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px',
                  backgroundColor: page === 1 ? '#e5e7eb' : 'var(--color-primary)',
                  color: page === 1 ? '#9ca3af' : 'white',
                  borderRadius: '6px',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  border: 'none'
                }}
              >
                <ChevronLeft size={20} />
              </button>
              
              <span style={{ fontWeight: '500', color: 'var(--color-text-main)' }}>
                 Сторінка {page} з {totalPages}
              </span>
              
              <button 
                onClick={() => handlePageChange(page + 1)} 
                disabled={page === totalPages}
                className="btn"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '8px',
                  backgroundColor: page === totalPages ? '#e5e7eb' : 'var(--color-primary)',
                  color: page === totalPages ? '#9ca3af' : 'white',
                  borderRadius: '6px',
                  cursor: page === totalPages ? 'not-allowed' : 'pointer',
                  border: 'none'
                }}
              >
                <ChevronRight size={20} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default HomePage;
