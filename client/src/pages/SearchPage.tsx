import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductService } from '../services/product.service';
import type { Product } from '../types';
import ProductCard from '../components/ui/ProductCard';

const SearchPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const results = await ProductService.getAll(query);
        setProducts(results);
      } catch (error) {
        console.error('Failed to search products', error);
      } finally {
        setLoading(false);
      }
    };

    if (query) {
      fetchProducts();
    } else {
      setProducts([]);
      setLoading(false);
    }
  }, [query]);

  return (
    <div className="container" style={{padding: '40px 0'}}>
      <h2 style={{marginBottom: '20px', color: 'var(--color-primary)'}}>
        Результати пошуку для: "{query}"
      </h2>

      {loading ? (
        <p>Завантаження...</p>
      ) : (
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
            <p>За вашим запитом нічого не знайдено.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchPage;
